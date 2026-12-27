// ===============================
// LOCAL USER MEDIA CONFIG
// ===============================

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const USER_PHOTOS = [
  "011d2b1a-ed28-44e4-bb35-638ed6dcf296.JPG",
  "0135eb66-5d68-486c-9ebe-52e37324cc0e.JPG",
  "018e7a35-7543-4265-8453-84d5aff71db8.JPG",
  "08b7c104-996d-4290-aaf1-8e6a5e9678bf.JPG",
  "093cc8d6-3c4a-4c0a-8883-ae6eb401f261.JPG",
  "0b8c3e07-cbf5-4546-bcb5-caac43b56788.JPG",
  "131202c8-1c64-4d20-b930-0eebb9662ae8.JPG",
  "16fe1a49-c8b2-487c-afdb-608dcee646ca.JPG",
  "1864bd27-e3a3-476c-b00b-87d489f478f2.JPG",
  "1ed55423-8d4e-4263-8608-4ab7969ca6a7.JPG",
  "2a941191-708d-474b-aabc-f3944d77694e.JPG",
  "3251e531-688b-412f-a93f-016e94864b37.JPG",
  "390a23d2-9b55-49a4-96cf-0b1c3b631e94.JPG",
  "3e7a1e15-0a6c-4a55-b7aa-65b4052ceab2.JPG",
  "420fa318-5499-4435-af33-bbab35b3f346.JPG",
  "4489fe46-bb8c-4418-acd2-26074ab77390.JPG",
  "46450f0e-7d4b-4df9-8c91-6b8ad76a706c.JPG",
  "531541cd-98e9-4d06-86b2-b159a43b16f6.JPG",
  "532b466d-b698-414e-8a6e-d4f7672afd79.JPG",
  "6638ea26-0bd5-4e97-8dc2-68eb401293e3.JPG",
  "6a17d6c2-6a60-408a-a249-e4ee942eabda.JPG",
  "711b3adf-c5f0-4404-bcd0-fb8887e5ff1f.JPG",
  "75db2d85-ce2b-43f5-83e4-50ed1ab10ea0.JPG",
  "7bddd0cb-f062-4413-9e62-1bb236480dce.JPG",
  "7dbbf910-f464-4591-840e-767fc59344be.JPG",
  "7f907d2e-ab27-4da1-893c-2b04057b177f.JPG",
  "7fda3419-f555-449d-bce0-ce22b317437a.JPG",
  "8730a33b-d9ba-4b3f-9410-5a028fc64d49.JPG",
  "8ae9cf1e-6217-4b28-9ebb-57f47f3b7aca.JPG",
  "8e81eaa4-43d4-4424-9e9b-dc7aa931e6b1.JPG",
  "962730a2-04ab-4fed-b5c3-2d08271271a7.JPG",
  "9799d27d-2d55-44af-87a2-ce2c99315c9c.JPG",
  "9ce0db41-d545-479a-bcbc-aa4c51e1f9e8.JPG",
  "aad1dfc7-c77d-4774-ad2a-7365b3fc0ce4.JPG",
  "ab4495c9-3424-4ab8-b9e0-d5b802f475b7.JPG",
  "add2eb60-7d2e-4253-8b1b-97f520b6dd21.JPG",
  "b1931048-a914-4802-aa9c-4f8536e5823d.JPG",
  "bdc53f30-fa28-4515-a741-e1ea8b98602f.JPG",
  "c8694a74-8dec-42ab-a306-7ca0498943e7.JPG",
  "c968e310-4b2b-40a4-8e56-bd6461ebcc38.JPG",
  "d014abe7-001c-4401-84a2-cf30a2a2116f.JPG",
  "d56c143c-0d56-4b68-b9f9-e156b0009718.JPG",
  "d86783ae-3ba5-4362-8bab-34b38aaaa1b5.JPG",
  "dcedae09-d1b3-44eb-94ff-205fe07e21f0.JPG",
  "e2d9c229-d182-4fd2-87aa-49bd8022cc1d.JPG",
  "e9fa22a1-9c82-4e95-b478-c8ee133cb8cb.JPG",
  "ee9dd2b1-c69b-4d19-8573-7df836855961.JPG",
  "eeb88aa1-1a6a-4b2b-91d9-9de06f9215aa.JPG",
  "eef73c5d-978e-4de6-940b-cf73f4b3978d.JPG",
  "fe2bb5b1-6f6d-4749-958e-0f72841b8c70.JPG"
];

export const USER_VIDEOS = [
  "181873df-340d-45e1-9444-e395b7ee6916.MP4",
  "2f06192d-142f-4862-a9ed-7f8fa32d9108.MP4",
  "4bbdb33b-4c57-493b-aed0-4e3f6b4c61a5.MP4",
  "95374d6b-3a42-4d4f-b0c7-37c14699b988.MP4",
  "c2748a99-ec05-42d1-ae4a-36e83d18b1e4.MP4",
  "fa43626b-7d76-4efb-aad1-e4cfa86d25fc.MP4"
];

export type MediaItem = {
  id: string;
  type: 'photo' | 'video';
  src: string;
};

// Interleave photos and videos in balanced ratio
const photoItems: MediaItem[] = USER_PHOTOS.map((file, idx) => ({
  id: `photo-${idx}`,
  type: 'photo' as const,
  src: `${BASE_PATH}/media/${file}`
}));

const videoItems: MediaItem[] = USER_VIDEOS.map((file, idx) => ({
  id: `video-${idx}`,
  type: 'video' as const,
  src: `${BASE_PATH}/media/${file}`
}));

// Alternating pattern: 2 photos, 1 video...
const buildBalancedMediaList = (): MediaItem[] => {
  const result: MediaItem[] = [];
  let p = 0;
  let v = 0;
  while (p < photoItems.length || v < videoItems.length) {
    if (p < photoItems.length) result.push(photoItems[p++]);
    if (p < photoItems.length) result.push(photoItems[p++]);
    if (v < videoItems.length) result.push(videoItems[v++]);
  }
  return result;
};

export const ALL_MEDIA = buildBalancedMediaList();


// ===============================
// DATE CONFIG
// ===============================

export const TARGET_DATE = new Date("2026-10-04T00:00:00");
