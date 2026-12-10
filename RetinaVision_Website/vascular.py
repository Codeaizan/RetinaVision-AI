import numpy as np
from skimage.morphology import skeletonize
from scipy.ndimage import convolve, distance_transform_edt, label

def calculate_tortuosity(skeleton):

    kernel = np.ones((3, 3), dtype=np.int32)
    kernel[1, 1] = 0

    neighbors = convolve(
        skeleton.astype(np.int32),
        kernel,
        mode="constant",
        cval=0
    )

    # Remove branching points
    segments = skeleton & (neighbors < 3)

    labeled_segments, num_segments = label(
        segments,
        structure=np.ones((3, 3))
    )

    tortuosity_values = []

    for i in range(1, num_segments + 1):

        segment = labeled_segments == i

        coords = np.argwhere(segment)

        # Ignore very short segments
        if len(coords) < 10:
            continue

        segment_neighbors = convolve(
            segment.astype(np.int32),
            kernel,
            mode="constant",
            cval=0
        )

        endpoints = np.argwhere(
            segment & (segment_neighbors == 1)
        )

        if len(endpoints) != 2:
            continue

        # Calculate straight-line distance
        straight_distance = np.linalg.norm(
            endpoints[0] - endpoints[1]
        )

        # Calculate path length
        path_length = 0

        for dy, dx in [(0, 1), (1, 0),
                       (1, 1), (1, -1)]:

            shifted = np.roll(
                segment,
                shift=(dy, dx),
                axis=(0, 1)
            )

            if dy == 1:
                shifted[0, :] = False

            if dx == 1:
                shifted[:, 0] = False

            if dx == -1:
                shifted[:, -1] = False

            connections = np.sum(segment & shifted)

            path_length += (
                connections * np.hypot(dy, dx)
            )

        if straight_distance > 0:

            tortuosity_values.append(
                path_length / straight_distance
            )

    return tortuosity_values


def extract_vascular_features(vessel_mask, fov_mask):

    vessel_mask = vessel_mask.astype(bool)
    fov_mask = fov_mask.astype(bool)

    vessel_mask = vessel_mask & fov_mask

    # Vessel density
    density = (
        np.sum(vessel_mask) /
        max(np.sum(fov_mask), 1)
    ) * 100

    # Skeletonization
    skeleton = skeletonize(vessel_mask)

    # Vessel centerline pixels
    length = np.sum(skeleton)

    # Branching points
    kernel = np.ones((3, 3), dtype=np.int32)
    kernel[1, 1] = 0

    neighbors = convolve(
        skeleton.astype(np.int32),
        kernel,
        mode="constant",
        cval=0
    )

    branch_points = skeleton & (neighbors >= 3)

    _, branch_count = label(
        branch_points,
        structure=np.ones((3, 3))
    )

    # Vessel width
    distance_map = distance_transform_edt(vessel_mask)

    widths = 2 * distance_map[skeleton]

    # Tortuosity
    tortuosities = calculate_tortuosity(skeleton)

    # Return all features
    return {

        "Vessel Density (%)": float(density),

        "Centerline Pixels": int(length),

        "Branching Points": int(branch_count),

        "Average Width (px)": (
            float(np.mean(widths))
            if len(widths) else np.nan
        ),

        "Maximum Width (px)": (
            float(np.max(widths))
            if len(widths) else np.nan
        ),

        "Average Tortuosity": (
            float(np.mean(tortuosities))
            if len(tortuosities) else np.nan
        ),

        "Maximum Tortuosity": (
            float(np.max(tortuosities))
            if len(tortuosities) else np.nan
        )

    }
