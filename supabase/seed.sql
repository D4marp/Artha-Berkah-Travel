-- Opsional: katalog awal. PERIKSA harga dan daftar mobilnya dulu, lalu jalankan setelah schema.sql.
insert into public.cars (slug, name, category, price, seats, transmission, fuel, image, available, rental_type, features, badge) values
  ('agya', 'Toyota Agya', 'City Car', 350000, 5, 'MT / AT', 'Bensin', '/fleet-suv.jpg', true, 'Lepas Kunci', array['Irit BBM', 'Audio Bluetooth', 'Compact', 'USB charger'], 'Hemat'),
  ('brio-satya', 'Honda Brio', 'City Car', 400000, 5, 'Automatic', 'Bensin', '/fleet-suv.jpg', true, 'Lepas Kunci', array['Irit BBM', 'Audio Bluetooth', 'Kamera parkir', 'Compact'], 'Paling diminati'),
  ('avanza-xenia', 'Avanza / Xenia', 'Family MPV', 450000, 7, 'Automatic', 'Bensin', '/fleet-mpv.jpg', true, 'Lepas Kunci', array['AC dingin', 'Audio Bluetooth', 'Bagasi luas', 'USB charger'], 'Paling diminati'),
  ('mobilio', 'Honda Mobilio', 'Family MPV', 450000, 7, 'Automatic', 'Bensin', '/fleet-mpv.jpg', true, 'Lepas Kunci', array['AC double blower', 'Kabin lega', 'Audio Bluetooth', 'Bagasi fleksibel'], ''),
  ('xpander', 'Mitsubishi Xpander', 'Family MPV', 550000, 7, 'Automatic', 'Bensin', '/fleet-mpv.jpg', true, 'Lepas Kunci', array['AC double blower', 'Kabin lega', 'Kamera parkir', 'USB charger'], 'Favorit keluarga'),
  ('innova-reborn', 'Innova Reborn', 'Business MPV', 750000, 7, 'Automatic', 'Diesel', '/fleet-van.jpg', true, 'Lepas Kunci', array['Captain seat', 'AC double blower', 'Audio Bluetooth', 'Kabin premium'], 'Best value'),
  ('innova-zenix', 'Innova Zenix', 'Business MPV', 950000, 7, 'Automatic', 'Hybrid', '/fleet-van.jpg', true, 'Lepas Kunci', array['Hybrid', 'Captain seat', 'Toyota Safety Sense', 'Kabin premium'], 'Hybrid'),
  ('fortuner-pajero', 'Fortuner / Pajero', 'Premium SUV', 1250000, 7, 'Automatic', 'Diesel', '/fleet-suv.jpg', true, 'Lepas Kunci', array['Leather seat', 'Cruise control', 'Kamera parkir', 'Kabin premium'], 'Premium'),
  ('air-ev', 'Wuling Air EV', 'Mobil Listrik', 500000, 4, 'Automatic', 'Listrik', '/fleet-suv.jpg', true, 'Lepas Kunci', array['Kendaraan listrik', 'Voice command', 'Compact', 'Biaya energi hemat'], 'Electric'),
  ('ioniq-5', 'Hyundai Ioniq 5', 'Mobil Listrik', 1400000, 5, 'Automatic', 'Listrik', '/fleet-suv.jpg', true, 'Lepas Kunci', array['Full electric', 'Fast charging', 'ADAS', 'Kabin futuristik'], ''),
  ('hiace-commuter', 'Hiace Commuter', 'Minibus', 1250000, 16, 'Manual', 'Diesel', '/fleet-van.jpg', true, 'Dengan Sopir', array['16 kursi', 'AC setiap baris', 'Bagasi luas', 'Termasuk driver'], 'Rombongan'),
  ('hiace-premio', 'Hiace Premio', 'Minibus', 1450000, 14, 'Manual', 'Diesel', '/fleet-van.jpg', false, 'Dengan Sopir', array['14 kursi', 'AC setiap baris', 'Bagasi luas', 'Termasuk driver'], ''),
  ('alphard', 'Toyota Alphard', 'Executive', 2800000, 6, 'Automatic', 'Bensin', '/fleet-van.jpg', true, 'Dengan Sopir', array['Captain seat', 'Power door', 'Entertainment', 'Kabin VIP'], 'Executive')
on conflict (slug) do nothing;
