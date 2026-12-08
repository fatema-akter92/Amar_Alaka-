from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from core.models import Area, CleanupAction, HazardReport, LocalityMission, ReliefItem, Shelter, UserProfile

# 100% Local Verified Real Bangladesh Photos (served from frontend/public/images/)
FLOOD_POOL = [
    '/images/flood-dhaka-1.jpg',
    '/images/flood-dhaka-2.jpg',
    '/images/flood-dhaka-3.jpg',
    '/images/flood-sylhet.jpg',
    '/images/flood-ctg-1.jpg',
    '/images/flood-ctg-2.jpg',
    '/images/flood-kurigram.jpg',
    '/images/flood-bd.jpg',
]

ROAD_POOL = [
    '/images/road-broken-1.jpg',
    '/images/road-broken-2.jpg',
    '/images/road-broken-3.jpg',
]

DRAIN_POOL = [
    '/images/drain-bd.jpg',
    '/images/drain-canal.jpg',
]

GARBAGE_POOL = [
    '/images/garbage-dhaka.jpg',
    '/images/drain-canal.jpg',
]

AREA_HERO_IMAGES = [
    '/images/flood-dhaka-1.jpg',
    '/images/flood-dhaka-2.jpg',
    '/images/flood-dhaka-3.jpg',
    '/images/road-broken-1.jpg',
    '/images/flood-dhaka-1.jpg',
    '/images/flood-dhaka-3.jpg',
    '/images/garbage-dhaka.jpg',
    '/images/road-broken-2.jpg',
    '/images/flood-sylhet.jpg',
    '/images/flood-bd.jpg',
    '/images/flood-sylhet.jpg',
    '/images/flood-kurigram.jpg',
    '/images/flood-bd.jpg',
    '/images/drain-canal.jpg',
    '/images/flood-sylhet.jpg',
    '/images/flood-kurigram.jpg',
    '/images/flood-ctg-1.jpg',
    '/images/flood-ctg-2.jpg',
    '/images/flood-ctg-1.jpg',
    '/images/flood-kurigram.jpg',
    '/images/flood-bd.jpg',
    '/images/drain-bd.jpg',
    '/images/drain-canal.jpg',
]


class Command(BaseCommand):
    help = 'Seed 23 Bangladesh flood & climate hotspots with distinct rotating photo pools'

    def handle(self, *args, **options):
        res_user, _ = User.objects.get_or_create(
            username='judge@amarelaka.com',
            defaults={'email': 'judge@amarelaka.com', 'first_name': 'Judge Resident'},
        )
        res_user.set_password('Demo@1234')
        res_user.save()
        UserProfile.objects.update_or_create(
            user=res_user, defaults={'role': 'resident', 'assigned_zone': 'Dhaka'}
        )

        auth_user, _ = User.objects.get_or_create(
            username='authority@amarelaka.com',
            defaults={'email': 'authority@amarelaka.com', 'first_name': 'City Corp & UNICEF Field Office'},
        )
        auth_user.set_password('Auth@1234')
        auth_user.save()
        UserProfile.objects.update_or_create(
            user=auth_user, defaults={'role': 'authority', 'assigned_zone': 'All Bangladesh'}
        )

        areas_data = [
            ('mirpur-10', 'Mirpur-10 Circle, Dhaka', 'মিরপুর-১০ গোলচত্বর, ঢাকা', 'Dhaka', 'major', 23.8069, 90.3687, 44, 7.2, 'Very High'),
            ('kazipara-shewrapara', 'Kazipara & Shewrapara, Dhaka', 'কাজীপাড়া ও শেওড়াপাড়া, ঢাকা', 'Dhaka', 'local', 23.7975, 90.3728, 38, 6.8, 'Very High'),
            ('dhanmondi-27', 'Dhanmondi 27, Dhaka', 'ধানমন্ডি ২৭, ঢাকা', 'Dhaka', 'major', 23.7549, 90.3742, 62, 8.1, 'High'),
            ('old-dhaka-chawkbazar', 'Chawkbazar, Old Dhaka', 'চকবাজার, পুরান ঢাকা', 'Dhaka', 'major', 23.7165, 90.3955, 34, 6.3, 'Extreme'),
            ('uttara-sector-7', 'Uttara Sector-7, Dhaka', 'উত্তরা সেক্টর-৭, ঢাকা', 'Dhaka', 'major', 23.8682, 90.3982, 68, 8.5, 'High'),
            ('mohammadpur-bosila', 'Bosila, Mohammadpur', 'বসিলা, মোহাম্মদপুর', 'Dhaka', 'local', 23.7484, 90.3489, 35, 5.9, 'High'),
            ('badda-link-road', 'Badda Link Road, Dhaka', 'বাড্ডা লিংক রোড, ঢাকা', 'Dhaka', 'local', 23.7805, 90.4266, 40, 6.5, 'Very High'),
            ('jatrabari-dholairpar', 'Jatrabari Crossing, Dhaka', 'যাত্রাবাড়ী মোড়, ঢাকা', 'Dhaka', 'major', 23.7104, 90.4349, 33, 6.1, 'Extreme'),
            ('sylhet-zindabazar', 'Zindabazar & Surma Bank, Sylhet', 'জিন্দাবাজার ও সুরমা পাড়, সিলেট', 'Sylhet Division', 'major', 24.8949, 91.8687, 36, 6.0, 'High'),
            ('sylhet-upashahar', 'Shahjalal Upashahar, Sylhet', 'শাহজালাল উপশহর, সিলেট', 'Sylhet Division', 'local', 24.8864, 91.8825, 32, 5.6, 'High'),
            ('sunamganj-sadar', 'Sunamganj Town & Surma Haor', 'সুনামগঞ্জ সদর ও হাওর এলাকা', 'Sylhet Division', 'major', 25.0658, 91.3950, 28, 4.8, 'Medium-High'),
            ('tahirpur-sunamganj', 'Tahirpur & Haor Basin, Sunamganj', 'তাহিরপুর হাওর এলাকা, সুনামগঞ্জ', 'Sylhet Division', 'local', 25.0933, 91.1755, 25, 4.2, 'Medium'),
            ('noakhali-maijdee', 'Maijdee Court, Noakhali', 'মাইজদী কোর্ট, নোয়াখালী', 'Noakhali & Feni', 'major', 22.8724, 91.0973, 30, 5.1, 'High'),
            ('begumganj-chowmuhani', 'Chowmuhani, Begumganj, Noakhali', 'চৌমুহনী, বেগমগঞ্জ, নোয়াখালী', 'Noakhali & Feni', 'local', 22.9447, 91.1249, 29, 5.0, 'Very High'),
            ('feni-sadar', 'Feni Sadar & Trunk Road', 'ফেনী সদর ও ট্রাংক রোড', 'Noakhali & Feni', 'major', 23.0159, 91.3976, 31, 5.3, 'High'),
            ('parshuram-feni', 'Parshuram & Muhuri River, Feni', 'পরশুরাম ও মুহুরী নদী, ফেনী', 'Noakhali & Feni', 'local', 23.2145, 91.4412, 26, 4.9, 'Medium'),
            ('chattogram-agrabad', 'Agrabad Commercial Area, Chattogram', 'আগ্রাবাদ, চট্টগ্রাম', 'Chattogram & Cumilla', 'major', 22.3238, 91.8124, 37, 5.8, 'Very High'),
            ('chattogram-halishahar', 'Halishahar & Tidal Zone, Chattogram', 'হালিশহর, চট্টগ্রাম', 'Chattogram & Cumilla', 'local', 22.3372, 91.7825, 34, 5.2, 'High'),
            ('cumilla-kandirpar', 'Kandirpar & Gomti Basin, Cumilla', 'কান্দিরপাড়, কুমিল্লা', 'Chattogram & Cumilla', 'major', 23.4607, 91.1809, 43, 6.7, 'High'),
            ('kurigram-chilmari', 'Chilmari & Brahmaputra Char, Kurigram', 'চিলমারী, কুড়িগ্রাম', 'Northern & Coastal', 'major', 25.5562, 89.6712, 27, 4.6, 'Medium'),
            ('sirajganj-sadar', 'Sirajganj Town & Jamuna Embankment', 'সিরাজগঞ্জ সদর ও যমুনা বাঁধ', 'Northern & Coastal', 'major', 24.4534, 89.7007, 35, 5.7, 'High'),
            ('barishal-sadar', 'Barishal Sadar & Kirtankhola Bank', 'বরিশাল সদর ও কীর্তনখোলা পাড়', 'Northern & Coastal', 'major', 22.7010, 90.3535, 42, 5.4, 'High'),
            ('satkhira-shyamnagar', 'Shyamnagar Coastal Belt, Satkhira', 'শ্যামনগর উপকূল, সাতক্ষীরা', 'Northern & Coastal', 'local', 22.3306, 89.1028, 29, 4.1, 'Medium'),
        ]

        HazardReport.objects.filter(reporter__isnull=True).delete()
        LocalityMission.objects.all().delete()
        ReliefItem.objects.all().delete()

        for idx, (slug, n_en, n_bn, pzone, ztype, lat, lon, drain, elev, pop) in enumerate(areas_data):
            hero_img = AREA_HERO_IMAGES[idx % len(AREA_HERO_IMAGES)]
            area, _ = Area.objects.update_or_create(
                slug=slug,
                defaults={
                    'name_en': n_en,
                    'name_bn': n_bn,
                    'parent_zone': pzone,
                    'zone_type': ztype,
                    'lat': lat,
                    'lon': lon,
                    'drainage_score': drain,
                    'elevation_m': elev,
                    'population_density': pop,
                    'image_url': hero_img,
                },
            )

            short_name = n_en.split(',')[0]
            short_bn = n_bn.split(',')[0]

            f1 = FLOOD_POOL[idx % len(FLOOD_POOL)]
            f2 = FLOOD_POOL[(idx + 5) % len(FLOOD_POOL)]
            d1 = DRAIN_POOL[idx % len(DRAIN_POOL)]
            d2 = DRAIN_POOL[(idx + 2) % len(DRAIN_POOL)]
            r1 = ROAD_POOL[idx % len(ROAD_POOL)]
            r2 = ROAD_POOL[(idx + 3) % len(ROAD_POOL)]
            g1 = GARBAGE_POOL[idx % len(GARBAGE_POOL)]
            g2 = GARBAGE_POOL[(idx + 1) % len(GARBAGE_POOL)]

            seed_reports = [
                ('waterlogging', 'critical', 'knee', f'Knee-deep floodwater at {short_name} Main Road', f'{short_bn} প্রধান সড়কে হাঁটু সমান জলাবদ্ধতা', 'Heavy rain & overflowed canal submerging main road.', 'ভারী বৃষ্টি ও খাল উপচে প্রধান সড়ক ডুবে গেছে।', f'{short_name} Main Road', 0.0014, -0.0011, f1, 17, 1, 'dispatched', 'Mobile dewatering pump assigned'),
                ('open_manhole', 'critical', 'none', f'Open drain & uncovered manhole at {short_name}', f'{short_bn} স্কুল গেটের পাশে খোলা ম্যানহোল ও ড্রেন', 'Uncovered drain pit; extreme danger under floodwater.', 'ঢাকনা নেই; বর্ষার পানির নিচে থাকলে মারাত্মক বিপদ।', f'{short_name} High School Gate', 0.0009, 0.0016, d1, 21, 0, 'pending', ''),
                ('broken_road', 'critical', 'ankle', f'Damaged & dug-up road in {short_name}', f'{short_bn} সংযোগ সড়কে পানিভর্তি ভাঙা রাস্তা', 'Floodwater & potholes slowing ambulances.', 'বন্যা ও বৃষ্টিতে রাস্তা ভেঙে বড় গর্ত তৈরি হয়েছে।', f'{short_name} Hospital Link Road', 0.0019, 0.0005, r1, 13, 1, 'pending', ''),
                ('garbage_pile', 'critical', 'none', f'Plastic waste clogging {short_name} drainage canal', f'{short_bn} প্রধান ড্রেনেজ খালের মুখে ময়লার স্তূপ', 'Polythene & waste blocking stormwater outflow.', 'পলিথিন ও ময়লা জমে পানি নিষ্কাশন খাল বন্ধ হয়ে আছে।', f'{short_name} Main Canal', 0.0004, -0.0019, g1, 19, 0, 'pending', ''),
                ('waterlogging', 'medium', 'ankle', f'Ankle-deep rainwater inside {short_name} Residential Area', f'{short_bn} আবাসিক এলাকায় জলাবদ্ধতা', 'Slow drain discharge causing stagnant water.', 'ড্রেনের পানি নামতে দেরি হওয়ায় পাড়ায় পানি জমেছে।', f'{short_name} Central Mosque Road', -0.0015, 0.0012, f2, 11, 2, 'pending', ''),
                ('open_manhole', 'critical', 'none', f'Collapsed drain slab near {short_name} Bus Stand', f'{short_bn} বাসস্ট্যান্ডের কাছে ভাঙা ড্রেন স্ল্যাব', 'Needs immediate bamboo barrier & warning flag.', 'ড্রেনের স্ল্যাব ভেঙে গেছে; জরুরি লাল ব্যারিকেড প্রয়োজন।', f'{short_name} Bus Stand', -0.0008, -0.0017, d2, 14, 0, 'dispatched', 'Red warning barrier ordered'),
                ('broken_road', 'medium', 'none', f'Submerged broken lane near {short_name} Bazar', f'{short_bn} বাজার রোডে কাদা-পানিতে ভাঙা রাস্তা', 'Damaged road surface after monsoon runoff.', 'বৃষ্টিতে রাস্তার একাংশ ভেঙে চলাচল ঝুঁকিপূর্ণ।', f'{short_name} Bazar Road', -0.0019, -0.0004, r2, 9, 1, 'pending', ''),
                ('garbage_pile', 'medium', 'none', f'Roadside waste pile blocking street drain in {short_name}', f'{short_bn} রাস্তার ড্রেনের ওপর ময়লার স্তূপ', 'Needs community cleanup before next heavy rain.', 'বৃষ্টির আগেই ড্রেন পরিষ্কার করা জরুরি।', f'{short_name} Market Drain', -0.0005, 0.0020, g2, 10, 2, 'pending', ''),
                ('open_manhole', 'critical', 'none', f'Manhole cover replaced at {short_name} College Road', f'{short_bn} কলেজ রোডে খোলা ম্যানহোলে ঢাকনা বসানো হয়েছে', 'New RCC slab installed by Ward Authority.', 'ওয়ার্ড কর্তৃপক্ষের উদ্যোগে নতুন ঢাকনা স্থাপন সম্পন্ন।', f'{short_name} College Gate', 0.0012, 0.0009, d1, 3, 18, 'resolved', 'New concrete manhole cover installed & verified'),
                ('garbage_pile', 'medium', 'none', f'Culvert plastic waste cleared in {short_name}', f'{short_bn} কালভার্টের ময়লার স্তূপ পরিষ্কার সম্পন্ন', 'City Corp & volunteers cleared 1.5 tons of waste.', 'সিটি কর্পোরেশন ও ভলান্টিয়াররা ড্রেনের মুখ পরিষ্কার করেছে।', f'{short_name} East Culvert', -0.0011, 0.0014, g1, 2, 22, 'resolved', 'Drain desilting & waste removal completed'),
                ('waterlogging', 'medium', 'ankle', f'Waterlogging pumped out near {short_name} Clinic', f'{short_bn} ক্লিনিক রোডের জলাবদ্ধতা নিষ্কাশন সম্পন্ন', 'Portable suction pump cleared stagnant water in 2 hours.', 'পোর্টেবল পাম্প দিয়ে জমা পানি সরানো হয়েছে।', f'{short_name} Clinic Road', 0.0007, -0.0014, f1, 4, 15, 'resolved', 'Suction pump operation completed'),
                ('broken_road', 'medium', 'none', f'Roadside pothole & shoulder erosion in {short_name}', f'{short_bn} উত্তর পাড়ায় রাস্তার পাশ ভেঙে গর্ত', 'Needs brick-chip temporary leveling.', 'অস্থায়ী ইটের খোয়া ফেলে সমান করা প্রয়োজন।', f'{short_name} North Para', -0.0014, -0.0008, r1, 12, 1, 'dispatched', 'Road repair crew scheduled for tomorrow'),
            ]

            for cat, sev, depth, t_en, t_bn, d_en, d_bn, lm, dlat, dlon, p_img, still, res, a_stat, a_note in seed_reports:
                HazardReport.objects.create(
                    area=area,
                    reporter_name='Community Sensor',
                    category=cat,
                    severity=sev,
                    water_depth=depth,
                    title_en=t_en,
                    title_bn=t_bn,
                    description_en=d_en,
                    description_bn=d_bn,
                    landmark=lm,
                    lat=round(lat + dlat, 6),
                    lon=round(lon + dlon, 6),
                    photo_url=p_img,
                    still_there_count=still,
                    resolved_count=res,
                    status='resolved' if a_stat == 'resolved' else 'active',
                    authority_status=a_stat,
                    authority_note=a_note,
                )

            LocalityMission.objects.create(
                area=area,
                agency='unicef',
                mission_type='safe_water',
                title_en=f'UNICEF Safe Drinking Water & Child WASH Kit in {short_name}',
                title_bn=f'{short_bn}-এ UNICEF নিরাপদ পানীয় জল ও শিশু হাইজিন কিট বিতরণ',
                target_beneficiaries=480,
                progress_pct=50,
                status='active',
                lead_officer='UNICEF WASH Field Team',
            )
            LocalityMission.objects.create(
                area=area,
                agency='city_corp',
                mission_type='dengue_fogging',
                title_en=f'City Corp Dengue Fogging & Drain Desilting in {short_name}',
                title_bn=f'{short_bn}-এ সিটি কর্পোরেশন মশক নিধন ফগিং ও ড্রেন পরিষ্কার অভিযান',
                target_beneficiaries=650,
                progress_pct=25,
                status='active',
                lead_officer='Ward Sanitation & Fogging Unit',
            )

            ReliefItem.objects.create(
                area=area,
                category='water',
                title_en=f'5L Safe Drinking Water & Water Purification Tablets ({short_name})',
                title_bn=f'{short_bn} এলাকার জন্য ৫ লিটার বিশুদ্ধ পানি ও পানি বিশুদ্ধকরণ ট্যাবলেট',
                needed_qty=200,
                pledged_qty=85,
                unit='bottles',
                contact_phone='01711-220011',
            )
            ReliefItem.objects.create(
                area=area,
                category='medicine',
                title_en=f'ORS Saline, Paracetamol & First-Aid Packs ({short_name})',
                title_bn=f'{short_bn}-এর জন্য ওআরএস স্যালাইন, প্যারাসিটামল ও প্রাথমিক চিকিৎসা বক্স',
                needed_qty=150,
                pledged_qty=60,
                unit='packs',
                contact_phone='16263 / 01819-001122',
            )

        self.stdout.write(
            self.style.SUCCESS(
                f'Seeded {Area.objects.count()} areas with rotated unique Bangladesh photos & {HazardReport.objects.count()} reports!'
            )
        )
