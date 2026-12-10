import cv2
import numpy as np
from skimage.morphology import skeletonize
from scipy.ndimage import convolve, distance_transform_edt, label

def calculate_tortuosity_and_segments(skeleton):
    """
    Computes tortuosity for all individual vessel segments between branching junctions.
    Tortuosity = Arc Length (geodesic pixel path length) / Chord Length (Euclidean distance between endpoints).
    """
    if np.sum(skeleton) == 0:
        return [], 0

    kernel = np.ones((3, 3), dtype=np.int32)
    kernel[1, 1] = 0

    neighbors = convolve(
        skeleton.astype(np.int32),
        kernel,
        mode="constant",
        cval=0
    )

    # Segments without junctions (neighbors < 3)
    segments = skeleton & (neighbors < 3)

    labeled_segments, num_segments = label(
        segments,
        structure=np.ones((3, 3))
    )

    tortuosity_values = []
    analyzed_segment_count = 0

    for i in range(1, num_segments + 1):
        segment = labeled_segments == i
        coords = np.argwhere(segment)

        # Ignore tiny segments (< 8 pixels) as they are likely skeletonization spurs
        if len(coords) < 8:
            continue

        analyzed_segment_count += 1

        segment_neighbors = convolve(
            segment.astype(np.int32),
            kernel,
            mode="constant",
            cval=0
        )

        endpoints = np.argwhere(segment & (segment_neighbors == 1))

        if len(endpoints) != 2:
            # For circular loop or branch-connected segment, use furthest pair of coordinates
            if len(coords) >= 10:
                dist_matrix = np.linalg.norm(coords[:, None, :] - coords[None, :, :], axis=-1)
                idx1, idx2 = np.unravel_index(np.argmax(dist_matrix), dist_matrix.shape)
                pt1, pt2 = coords[idx1], coords[idx2]
                straight_distance = float(np.linalg.norm(pt1 - pt2))
            else:
                continue
        else:
            straight_distance = float(np.linalg.norm(endpoints[0] - endpoints[1]))

        if straight_distance <= 1.0:
            continue

        # Calculate path length using directional connectivity
        path_length = 0.0
        for dy, dx in [(0, 1), (1, 0), (1, 1), (1, -1)]:
            shifted = np.roll(segment, shift=(dy, dx), axis=(0, 1))
            if dy == 1:
                shifted[0, :] = False
            if dx == 1:
                shifted[:, 0] = False
            if dx == -1:
                shifted[:, -1] = False

            connections = np.sum(segment & shifted)
            path_length += connections * np.hypot(dy, dx)

        if straight_distance > 0:
            tau = float(path_length / straight_distance)
            # Filter pathological ratios (> 5.0) which occur with closed degenerate loops
            if 1.0 <= tau <= 4.0:
                tortuosity_values.append(tau)

    return tortuosity_values, analyzed_segment_count


def extract_vascular_features(vessel_mask, fov_mask):
    """
    Extracts comprehensive quantitative vascular biomarkers from the binary vessel mask:
    - Vessel Density (%)
    - Centerline Pixels (length)
    - Branching Points (vascular bifurcations)
    - Average and Maximum Vessel Width (px) via Euclidean distance transform
    - Average and Maximum Vessel Tortuosity
    - Number of Analyzed Segments
    - Distribution histograms for widths and tortuosity
    - Area breakdown (vessel, parenchyma, background)
    """
    vessel_mask = vessel_mask.astype(bool)
    if fov_mask is not None:
        fov_mask = fov_mask.astype(bool)
        vessel_mask = vessel_mask & fov_mask
        valid_fov_pixels = int(np.sum(fov_mask))
    else:
        valid_fov_pixels = int(vessel_mask.size)

    total_pixels = int(vessel_mask.size)
    vessel_pixel_count = int(np.sum(vessel_mask))

    # Empty mask guard
    if vessel_pixel_count == 0 or valid_fov_pixels == 0:
        return {
            "metrics": {
                "vessel_density": 0.0,
                "centerline_pixels": 0,
                "branching_points": 0,
                "avg_width": None,
                "max_width": None,
                "avg_tortuosity": None,
                "max_tortuosity": None,
                "analyzed_segments": 0,
            },
            "distributions": {
                "width_distribution": [],
                "tortuosity_distribution": [],
                "area_breakdown": {
                    "vessel_pct": 0.0,
                    "retinal_background_pct": 100.0,
                    "outside_fov_pct": 0.0,
                }
            },
            "branch_coords": [],
            "skeleton_mask": np.zeros_like(vessel_mask, dtype=bool)
        }

    # 1. Vessel Density
    density = (vessel_pixel_count / max(valid_fov_pixels, 1)) * 100.0

    # 2. Skeletonization
    skeleton = skeletonize(vessel_mask)
    centerline_pixels = int(np.sum(skeleton))

    # 3. Branching Points
    kernel = np.ones((3, 3), dtype=np.int32)
    kernel[1, 1] = 0

    neighbors = convolve(
        skeleton.astype(np.int32),
        kernel,
        mode="constant",
        cval=0
    )

    branch_points = skeleton & (neighbors >= 3)
    labeled_branches, branch_count = label(
        branch_points,
        structure=np.ones((3, 3))
    )

    # Extract branch point coordinates for overlay visualization (y, x) -> (x, y)
    branch_coords_raw = np.argwhere(branch_points)
    # Downsample branch points for JSON payload if large
    if len(branch_coords_raw) > 500:
        sub_indices = np.linspace(0, len(branch_coords_raw) - 1, 500, dtype=int)
        branch_coords = [[int(pt[1]), int(pt[0])] for pt in branch_coords_raw[sub_indices]]
    else:
        branch_coords = [[int(pt[1]), int(pt[0])] for pt in branch_coords_raw]

    # 4. Vessel Width via Euclidean Distance Transform
    distance_map = distance_transform_edt(vessel_mask)
    # Caliber is twice the distance from centerline to nearest boundary
    widths = 2.0 * distance_map[skeleton]

    if len(widths) > 0:
        avg_width = float(np.mean(widths))
        max_width = float(np.percentile(widths, 99)) # 99th percentile for robust max
        
        # Binned width distribution
        bins = [0, 2, 4, 6, 8, 12, 100]
        bin_labels = ["< 2 px", "2 - 4 px", "4 - 6 px", "6 - 8 px", "8 - 12 px", "> 12 px"]
        hist, _ = np.histogram(widths, bins=bins)
        width_dist = [
            {"range": label_str, "count": int(count), "percentage": round(float(count / len(widths) * 100), 2)}
            for label_str, count in zip(bin_labels, hist)
        ]
    else:
        avg_width = None
        max_width = None
        width_dist = []

    # 5. Tortuosity and Segments
    tortuosities, num_segments = calculate_tortuosity_and_segments(skeleton)

    if len(tortuosities) > 0:
        avg_tortuosity = float(np.mean(tortuosities))
        max_tortuosity = float(np.max(tortuosities))
        
        t_bins = [1.0, 1.05, 1.10, 1.15, 1.25, 2.0]
        t_labels = ["1.00 - 1.05", "1.05 - 1.10", "1.10 - 1.15", "1.15 - 1.25", "> 1.25"]
        t_hist, _ = np.histogram(tortuosities, bins=t_bins)
        tortuosity_dist = [
            {"range": label_str, "count": int(count), "percentage": round(float(count / len(tortuosities) * 100), 2)}
            for label_str, count in zip(t_labels, t_hist)
        ]
    else:
        avg_tortuosity = None
        max_tortuosity = None
        tortuosity_dist = []

    # 6. Area breakdown
    vessel_pct = round((vessel_pixel_count / total_pixels) * 100.0, 2)
    outside_fov_count = total_pixels - valid_fov_pixels
    outside_fov_pct = round((outside_fov_count / total_pixels) * 100.0, 2)
    retinal_background_pct = round(100.0 - vessel_pct - outside_fov_pct, 2)

    return {
        "metrics": {
            "vessel_density": round(density, 2),
            "centerline_pixels": centerline_pixels,
            "branching_points": int(branch_count),
            "avg_width": round(avg_width, 2) if avg_width is not None else None,
            "max_width": round(max_width, 2) if max_width is not None else None,
            "avg_tortuosity": round(avg_tortuosity, 4) if avg_tortuosity is not None else None,
            "max_tortuosity": round(max_tortuosity, 4) if max_tortuosity is not None else None,
            "analyzed_segments": int(num_segments),
        },
        "distributions": {
            "width_distribution": width_dist,
            "tortuosity_distribution": tortuosity_dist,
            "area_breakdown": {
                "vessel_pct": vessel_pct,
                "retinal_background_pct": max(retinal_background_pct, 0.0),
                "outside_fov_pct": outside_fov_pct,
            }
        },
        "branch_coords": branch_coords,
        "skeleton_mask": skeleton
    }
