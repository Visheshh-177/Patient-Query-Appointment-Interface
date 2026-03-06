import 'dotenv/config';
import mongoose from 'mongoose';
import { Doctor } from './src/model/doctorModel.js';
import { User } from './src/model/userModel.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medicore_hospital';

const DOCTORS = [
  {
    doctorId: 'DOC-001',
    name: 'Dr. Carlos Mendez',
    department: 'Oncology',
    specialization: 'Hematology-Oncology',
    rating: 4.7,
    yearsOfExperience: 15,
    languages: ['English', 'Spanish'],
    about: 'Dr. Mendez is a leading hematology-oncologist with 15 years of expertise in blood cancers and solid tumors. He has pioneered several treatment protocols for rare hematological malignancies.',
    qualifications: ['MD, Johns Hopkins University', 'Fellowship in Hematology-Oncology, Memorial Sloan Kettering', 'Board Certified in Medical Oncology'],
    awards: ['American Society of Hematology Young Investigator Award', 'Top Oncologist — US News 2022', 'Excellence in Cancer Research Award 2020'],
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    email: 'carlos.mendez@medicore.com',
  },
  {
    doctorId: 'DOC-002',
    name: 'Dr. Elena Vasquez',
    department: 'Orthopedics',
    specialization: 'Joint Replacement Surgery',
    rating: 4.8,
    yearsOfExperience: 12,
    languages: ['English', 'Spanish', 'Portuguese'],
    about: 'Dr. Vasquez is an orthopedic surgeon specialising in minimally invasive joint replacement procedures. She has performed over 3,000 successful hip and knee replacements.',
    qualifications: ['MD, Stanford University School of Medicine', 'Residency in Orthopaedic Surgery, Mayo Clinic', 'Fellowship in Adult Reconstructive Surgery'],
    awards: ['Best Surgeon Award — California Medical Association 2023', 'Pioneer in Minimally Invasive Surgery', 'Patient Choice Award 2021'],
    availability: ['Monday', 'Wednesday', 'Friday'],
    email: 'elena.vasquez@medicore.com',
  },
  {
    doctorId: 'DOC-003',
    name: 'Dr. Nathan Brooks',
    department: 'Emergency',
    specialization: 'Trauma Surgery',
    rating: 4.9,
    yearsOfExperience: 18,
    languages: ['English'],
    about: 'Dr. Brooks is a trauma surgeon with unmatched expertise in emergency and critical care. He has treated over 10,000 trauma cases and serves as the head of the Level 1 Trauma Center.',
    qualifications: ['MD, Yale School of Medicine', 'General Surgery Residency, Massachusetts General Hospital', 'Trauma Surgery Fellowship, UCSF'],
    awards: ['Hero of Medicine Award 2023', 'Top Emergency Physician — Medical News Today', 'Outstanding Service Award — ATLS'],
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    email: 'nathan.brooks@medicore.com',
  },
  {
    doctorId: 'DOC-004',
    name: 'Dr. James Wilson',
    department: 'Cardiology',
    specialization: 'Electrophysiology',
    rating: 4.6,
    yearsOfExperience: 20,
    languages: ['English', 'French'],
    about: 'Dr. Wilson is a cardiac electrophysiologist with two decades of experience treating heart rhythm disorders. He is internationally recognized for his work in catheter ablation techniques.',
    qualifications: ['MD, Harvard Medical School', 'Cardiology Fellowship, Cleveland Clinic', 'Electrophysiology Fellowship, Massachusetts General Hospital'],
    awards: ['Heart Rhythm Society Distinguished Scientist Award', 'Top Cardiologist — US News 2022, 2023', 'Innovation in Cardiology Award'],
    availability: ['Tuesday', 'Thursday', 'Friday'],
    email: 'james.wilson@medicore.com',
  },
  {
    doctorId: 'DOC-005',
    name: 'Dr. Sarah Chen',
    department: 'Cardiology',
    specialization: 'Interventional Cardiology',
    rating: 4.9,
    yearsOfExperience: 12,
    languages: ['English', 'Mandarin'],
    about: 'Dr. Chen is a nationally recognised interventional cardiologist with expertise in complex coronary interventions and structural heart disease. She has performed over 2,000 catheterisation procedures.',
    qualifications: ['MD, Harvard Medical School, Boston', 'Interventional Cardiology Fellowship, Cleveland Clinic', 'Board Certified FACC'],
    awards: ['American College of Cardiology Young Investigator Award', 'Top Interventional Cardiologist 2023', 'Excellence in Structural Heart Disease'],
    availability: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
    email: 'sarah.chen@medicore.com',
  },
  {
    doctorId: 'DOC-006',
    name: 'Dr. Priya Patel',
    department: 'Neurology',
    specialization: 'Neurointervention',
    rating: 4.8,
    yearsOfExperience: 10,
    languages: ['English', 'Hindi', 'Gujarati'],
    about: 'Dr. Patel is a neurointerventionist specialising in minimally invasive treatments for stroke, brain aneurysms, and arteriovenous malformations.',
    qualifications: ['MD, AIIMS New Delhi', 'Neurology Residency, Johns Hopkins', 'Neurointerventional Fellowship, University of Pittsburgh'],
    awards: ['Rising Star in Neurology — AAN 2022', 'Best Research Paper — Stroke Conference 2021', 'Young Investigator Award — Society of NeuroInterventional Surgery'],
    availability: ['Monday', 'Tuesday', 'Thursday'],
    email: 'priya.patel@medicore.com',
  },
  {
    doctorId: 'DOC-007',
    name: 'Dr. Marcus Reed',
    department: 'Emergency',
    specialization: 'Emergency Medicine',
    rating: 4.5,
    yearsOfExperience: 8,
    languages: ['English', 'Spanish'],
    about: "Dr. Reed is an emergency medicine specialist with expertise in rapid triage and resuscitation. He leads the emergency department's quality improvement initiatives.",
    qualifications: ['MD, University of Michigan Medical School', 'Emergency Medicine Residency, Detroit Receiving Hospital', 'Board Certified in Emergency Medicine'],
    awards: ['Excellence in Emergency Care Award 2023', 'Medical Innovation Award — ACEP 2022'],
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    email: 'marcus.reed@medicore.com',
  },
  {
    doctorId: 'DOC-008',
    name: 'Dr. Aiko Tanaka',
    department: 'Pediatrics',
    specialization: 'Pediatric Pulmonology',
    rating: 4.9,
    yearsOfExperience: 14,
    languages: ['English', 'Japanese'],
    about: 'Dr. Tanaka is a pediatric pulmonologist dedicated to treating children with respiratory disorders including asthma, cystic fibrosis, and sleep-disordered breathing.',
    qualifications: ["MD, Keio University School of Medicine", "Pediatrics Residency, Boston Children's Hospital", 'Pediatric Pulmonology Fellowship, CHOP'],
    awards: ['Compassionate Doctor Award 2022, 2023', 'Top Pediatric Specialist — Healthgrades', 'Research Excellence Award — ATS'],
    availability: ['Monday', 'Tuesday', 'Wednesday', 'Friday'],
    email: 'aiko.tanaka@medicore.com',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB connected to:', MONGO_URI);

    // ── Upsert doctors (safe to re-run) ──────────────────────────────────
    let doctorCount = 0;
    for (const doc of DOCTORS) {
      await Doctor.findOneAndUpdate(
        { doctorId: doc.doctorId },
        doc,
        { upsert: true, new: true, runValidators: true }
      );
      doctorCount++;
    }
    console.log(`✅ Upserted ${doctorCount} doctors into MongoDB`);

    // ── Upsert doctor user accounts ───────────────────────────────────────
    for (const doc of DOCTORS) {
      const existing = await User.findOne({ email: doc.email });
      if (!existing) {
        await User.create({
          name:         doc.name,
          email:        doc.email,
          passwordHash: User.hashPassword('doctor123'),
          role:         'doctor',
          doctorId:     doc.doctorId,
        });
        console.log(`  → Created user account for ${doc.name}`);
      } else if (!existing.doctorId) {
        // Fix missing doctorId on existing user
        await User.findByIdAndUpdate(existing._id, { doctorId: doc.doctorId });
        console.log(`  → Fixed doctorId for ${doc.name}`);
      }
    }

    // ── Upsert admin ──────────────────────────────────────────────────────
    const adminEmail = 'admin@medicore.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name:         'Admin User',
        email:        adminEmail,
        passwordHash: User.hashPassword('admin123'),
        role:         'admin',
      });
      console.log('✅ Admin created: admin@medicore.com / admin123');
    } else {
      console.log('ℹ️  Admin already exists');
    }

    // ── Summary ───────────────────────────────────────────────────────────
    const totalDoctors = await Doctor.countDocuments();
    const totalUsers   = await User.countDocuments();
    console.log(`\n📊 Database summary:`);
    console.log(`   Doctors: ${totalDoctors}`);
    console.log(`   Users:   ${totalUsers}`);

    console.log('\n🎉 Seeding complete!');
    console.log('\n📋 LOGIN CREDENTIALS:');
    console.log('   Admin:   admin@medicore.com / admin123');
    console.log('   Doctors: <email> / doctor123');
    console.log('   e.g.     sarah.chen@medicore.com / doctor123');
    console.log('   Patients: Register at /register');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
