-- ============================================================
-- PawHaven — sample animal listings
-- Run after schema.sql. Uses the image files bundled in
-- client/public/images/pets/ so the app works without remote images.
-- ============================================================

insert into public.animals
  (id, name, species, breed, gender, age, size, colors, description, status, image_url, gallery, views, published_at)
values
  (
    1, 'Bella', 'Dog', 'Golden Retriever', 'Female', 3, 'Large', 'Golden',
    'Bella is a sunshine-filled girl who loves everyone she meets. She walks beautifully on a leash, knows basic commands, and would happily spend the whole day playing fetch.',
    'Available', '/images/pets/bella-1.jpg',
    array['/images/pets/bella-1.jpg', '/images/pets/bella-2.jpg', '/images/pets/bella-3.jpg'],
    248, now() - interval '1 day'
  ),
  (
    2, 'Milo', 'Cat', 'Domestic Shorthair', 'Male', 2, 'Small', 'Orange & White',
    'Milo is a curious orange tabby with a loud purr and a playful streak. He enjoys sunny windowsills, feather toys, and curling up beside his favorite people.',
    'Available', '/images/pets/milo-1.jpg',
    array['/images/pets/milo-1.jpg', '/images/pets/milo-2.jpg', '/images/pets/milo-3.jpg'],
    312, now() - interval '2 days'
  ),
  (
    3, 'Luna', 'Cat', 'Snowshoe', 'Female', 1, 'Small', 'Cream & White',
    'Luna is a gentle, talkative cat who loves head scratches. She gets along well with other cats and would do best in a calm home where she can be pampered.',
    'Adopted', '/images/pets/luna-1.jpg',
    array['/images/pets/luna-1.jpg', '/images/pets/luna-2.jpg'],
    198, now() - interval '14 days'
  ),
  (
    4, 'Rocky', 'Dog', 'Australian Shepherd', 'Male', 4, 'Medium', 'Brown & White',
    'Rocky is a smart, energetic herding dog who thrives on outdoor adventures. He already knows sit, stay, and shake, and he is always ready for a hike or a game of Frisbee.',
    'Available', '/images/pets/rocky-1.jpg',
    array['/images/pets/rocky-1.jpg', '/images/pets/rocky-2.jpg'],
    421, now() - interval '9 days'
  ),
  (
    5, 'Daisy', 'Rabbit', 'Holland Lop', 'Female', 1, 'Small', 'Cream',
    'Daisy is a sweet lop-eared rabbit who loves fresh hay, leafy greens, and quiet cuddles. She is litter trained and looking for a calm indoor home.',
    'Available', '/images/pets/daisy-1.jpg',
    array['/images/pets/daisy-1.jpg', '/images/pets/daisy-2.jpg'],
    156, now() - interval '3 days'
  ),
  (
    6, 'Charlie', 'Dog', 'Beagle', 'Male', 4, 'Medium', 'Tricolor',
    'Charlie is a friendly beagle with a nose for adventure and a heart of gold. He loves sniffing around the yard, snuggling on the couch, and making new friends.',
    'Available', '/images/pets/charlie-1.jpg',
    array['/images/pets/charlie-1.jpg', '/images/pets/charlie-2.jpg'],
    287, now() - interval '5 days'
  ),
  (
    7, 'Olive', 'Cat', 'British Shorthair', 'Female', 6, 'Medium', 'Blue Grey',
    'Olive is a mellow, independent lady who enjoys the simple things in life: a soft bed, a warm lap, and dinner served on time. She would prefer a quiet home without young children.',
    'Available', '/images/pets/olive-1.jpg',
    array['/images/pets/olive-1.jpg', '/images/pets/olive-2.jpg'],
    143, now() - interval '6 days'
  ),
  (
    8, 'Coco', 'Rabbit', 'Mixed Breed', 'Female', 2, 'Small', 'White',
    'Coco is a curious rabbit who enjoys exploring cardboard tunnels and munching on parsley. She is gentle when handled and would love a family who will let her hop around safely.',
    'Adopted', '/images/pets/coco-1.jpg',
    array['/images/pets/coco-1.jpg'],
    134, now() - interval '16 days'
  ),
  (
    9, 'Max', 'Dog', 'Labrador Retriever', 'Male', 8, 'Large', 'Chocolate',
    'Max is a gentle senior with plenty of love left to give. He is house trained, calm around children, and happiest when he is lying at your feet after a short, easy walk.',
    'Available', '/images/pets/max-1.jpg',
    array['/images/pets/max-1.jpg', '/images/pets/max-2.jpg'],
    365, now() - interval '11 days'
  ),
  (
    10, 'Kiwi', 'Bird', 'Green Cheek Conure', 'Male', 3, 'Small', 'Green & Yellow',
    'Kiwi is a bright little parrot with a big personality. He loves chatting to his reflection, playing with foraging toys, and spending time out of his cage with people he trusts.',
    'Available', '/images/pets/kiwi-1.jpg',
    array['/images/pets/kiwi-1.jpg'],
    112, now() - interval '7 days'
  ),
  (
    11, 'Nala', 'Cat', 'Maine Coon Mix', 'Female', 5, 'Large', 'Brown Tabby',
    'Nala is a fluffy, laid-back cat who thinks she is royalty. She enjoys being brushed, watching birds from the window, and greeting her humans with a soft chirp.',
    'Available', '/images/pets/nala-1.jpg',
    array['/images/pets/nala-1.jpg', '/images/pets/nala-2.jpg'],
    229, now() - interval '4 days'
  ),
  (
    12, 'Peanut', 'Hamster', 'Syrian Hamster', 'Male', 1, 'Small', 'Golden & White',
    'Peanut is a busy little hamster who loves burrowing, running on his wheel, and stashing treats. He is easy to care for and makes a wonderful first small pet.',
    'Available', '/images/pets/peanut-1.jpg',
    array['/images/pets/peanut-1.jpg'],
    98, now() - interval '8 days'
  )
on conflict (id) do nothing;

-- Keep the identity sequence ahead of the seeded ids.
select setval(
  pg_get_serial_sequence('public.animals', 'id'),
  (select coalesce(max(id), 0) + 1 from public.animals),
  false
);
