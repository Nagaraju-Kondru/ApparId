"""
Management command to seed initial production-grade demo data for APAAR Verify.
All India Council for Technical Education (AICTE)
"""
from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from accounts.models import User
from core.models import College, Student, AuditLog
from core.mock_apaar import MockApaarService

class Command(BaseCommand):
    help = 'Seeds initial demo colleges, students, and admin account'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Clearing previous demo records..."))
        AuditLog.objects.all().delete()
        Student.objects.all().delete()
        College.objects.all().delete()
        User.objects.all().delete()

        # 1. AICTE Admin
        admin_email = "admin@aicte.gov.in"
        admin_pass = "Admin@123"
        admin_user = User.objects.create_superuser(
            email=admin_email,
            password=admin_pass,
            phone="9876543210"
        )
        self.stdout.write(self.style.SUCCESS(f"Created Admin: {admin_email}"))

        # 2. Colleges (6 Approved across states, 1 Pending)
        colleges_data = [
            {
                "name": "Chaitanya Bharathi Institute of Technology",
                "aicte_code": "1-1029384751",
                "state": "Telangana",
                "city": "Hyderabad",
                "email": "cbit@aicte.edu.in",
                "phone": "9849012345",
                "status": "APPROVED",
            },
            {
                "name": "College of Engineering Pune (COEP)",
                "aicte_code": "1-2039485762",
                "state": "Maharashtra",
                "city": "Pune",
                "email": "coep@aicte.edu.in",
                "phone": "9822012345",
                "status": "APPROVED",
            },
            {
                "name": "PSG College of Technology",
                "aicte_code": "1-3049586773",
                "state": "Tamil Nadu",
                "city": "Coimbatore",
                "email": "psg@aicte.edu.in",
                "phone": "9443012345",
                "status": "APPROVED",
            },
            {
                "name": "BMS College of Engineering",
                "aicte_code": "1-4059687784",
                "state": "Karnataka",
                "city": "Bengaluru",
                "email": "bms@aicte.edu.in",
                "phone": "9845012345",
                "status": "APPROVED",
            },
            {
                "name": "Harcourt Butler Technical University",
                "aicte_code": "1-5069788795",
                "state": "Uttar Pradesh",
                "city": "Kanpur",
                "email": "hbtu@aicte.edu.in",
                "phone": "9415012345",
                "status": "APPROVED",
            },
            {
                "name": "VNR Vignana Jyothi Institute of Engineering & Technology",
                "aicte_code": "1-6079889706",
                "state": "Telangana",
                "city": "Hyderabad",
                "email": "vnrvjiet@aicte.edu.in",
                "phone": "9849112233",
                "status": "APPROVED",
            },
            {
                "name": "Sardar Vallabhbhai National Institute of Technology",
                "aicte_code": "1-7089990717",
                "state": "Gujarat",
                "city": "Surat",
                "email": "svnit@aicte.edu.in",
                "phone": "9825012345",
                "status": "PENDING_APPROVAL",
            },
        ]

        created_colleges = []
        college_pass = "CollegePassword@123"

        for cdata in colleges_data:
            user = User.objects.create_user(
                email=cdata["email"],
                password=college_pass,
                role='COLLEGE',
                phone=cdata["phone"]
            )
            college = College.objects.create(
                user=user,
                name=cdata["name"],
                aicte_code=cdata["aicte_code"],
                state=cdata["state"],
                city=cdata["city"],
                email=cdata["email"],
                phone=cdata["phone"],
                approval_status=cdata["status"]
            )
            if cdata["status"] == "APPROVED":
                created_colleges.append(college)
            self.stdout.write(f"Created College [{cdata['status']}]: {cdata['name']}")

        # 3. Students
        courses = [
            "B.Tech Computer Science & Engineering",
            "B.Tech Information Technology",
            "B.Tech Electronics & Communication",
            "B.Tech Artificial Intelligence & Data Science",
            "B.Tech Mechanical Engineering",
            "B.Tech Civil Engineering"
        ]
        years = ["1st Year", "2nd Year", "3rd Year", "4th Year"]

        student_count = 0
        now = timezone.now()

        # A) 32 VERIFIED students matching MockApaarService
        mock_registry = MockApaarService.MOCK_REGISTRY
        for idx, (apaar_id, info) in enumerate(mock_registry.items()):
            if not apaar_id.startswith('10002'):
                continue
            col = created_colleges[idx % len(created_colleges)]
            course = courses[idx % len(courses)]
            year = years[idx % len(years)]
            
            # Create student
            student = Student.objects.create(
                apaar_id=apaar_id,
                full_name=info["name"],
                dob=info["dob"],
                course=course,
                year=year,
                email=f"{info['name'].lower().replace(' ', '.')}@student.ac.in",
                phone=f"98{idx+10:02d}123456",
                college=col,
                status='VERIFIED',
                rejection_reason='',
                verified_at=now - timedelta(days=(idx % 10) + 1)
            )
            student.generate_certificate_no()
            student.save(update_fields=['certificate_no'])
            # Create user for student
            user = User.objects.create_user(
                apaar_id=apaar_id,
                email=student.email,
                phone=student.phone,
                role='STUDENT'
            )
            student.user = user
            student.save(update_fields=['user'])
            student_count += 1

        # B) 24 PENDING students
        pending_names = [
            ("Kavita Nair", "2004-03-15", "100030004001"),
            ("Mohit Singhania", "2003-07-22", "100030004002"),
            ("Aishwarya Ramaswamy", "2002-11-19", "100030004003"),
            ("Siddhesh Shinde", "2004-01-08", "100030004004"),
            ("Pooja Choudhury", "2003-09-30", "100030004005"),
            ("Anirudh Bhat", "2002-04-12", "100030004006"),
            ("Swati Agarwal", "2004-06-25", "100030004007"),
            ("Pranav Kulkarni", "2003-12-14", "100030004008"),
            ("Deepa Radhakrishnan", "2002-08-03", "100030004009"),
            ("Nikhil Tiwari", "2004-05-18", "100030004010"),
            ("Bhavya Rao", "2003-02-27", "100030004011"),
            ("Yashwant Chauhan", "2002-10-09", "100030004012"),
            ("Meenakshi Sundaram", "2004-04-01", "100030004013"),
            ("Akash Sengupta", "2003-01-20", "100030004014"),
            ("Gayatri Joshi", "2002-06-16", "100030004015"),
            ("Rupesh Pandey", "2004-09-11", "100030004016"),
            ("Ritika Bhasin", "2003-03-07", "100030004017"),
            ("Suraj Gowda", "2002-12-24", "100030004018"),
            ("Pallavi Saxena", "2004-07-13", "100030004019"),
            ("Tejaswi Nallamothu", "2003-05-02", "100030004020"),
            ("Omkar More", "2002-09-29", "100030004021"),
            ("Shruti Das", "2004-02-11", "100030004022"),
            ("Kiran Kumar Reddy", "2003-08-17", "100030004023"),
            ("Madhuri Iyer", "2002-11-04", "100030004024"),
        ]

        for idx, (p_name, p_dob, p_apaar) in enumerate(pending_names):
            col = created_colleges[idx % len(created_colleges)]
            student = Student.objects.create(
                apaar_id=p_apaar,
                full_name=p_name,
                dob=p_dob,
                course=courses[idx % len(courses)],
                year=years[idx % len(years)],
                email=f"{p_name.lower().replace(' ', '.')}@student.ac.in",
                phone=f"97{idx+10:02d}654321",
                college=col,
                status='PENDING',
                rejection_reason=''
            )
            user = User.objects.create_user(
                apaar_id=p_apaar,
                email=student.email,
                phone=student.phone,
                role='STUDENT'
            )
            student.user = user
            student.save(update_fields=['user'])
            student_count += 1

        # C) 26 REJECTED students
        rejected_reasons = [
            "APAAR ID not found in DigiLocker/APAAR registry.",
            "Name does not match APAAR record. Expected 'Rajesh M. Kumar', received 'Rajesh Kumar'.",
            "Date of Birth does not match APAAR record.",
            "Identity mismatch in academic credit repository.",
            "Invalid enrollment certificate verification code.",
        ]

        rejected_names = [
            ("Vikrant Rathi", "2004-04-14", "100050006001"),
            ("Shalini Menon", "2003-08-21", "100050006002"),
            ("Abhay Pratap Singh", "2002-12-11", "100050006003"),
            ("Komal Somani", "2004-02-03", "100050006004"),
            ("Girish Chandran", "2003-10-18", "100050006005"),
            ("Payal Bhardwaj", "2002-05-09", "100050006006"),
            ("Harish Narayanan", "2004-07-24", "100050006007"),
            ("Monika Gokhale", "2003-01-31", "100050006008"),
            ("Kunal Varma", "2002-09-14", "100050006009"),
            ("Archana Dixit", "2004-06-08", "100050006010"),
            ("Sameer Kadam", "2003-03-19", "100050006011"),
            ("Leela Venkatesan", "2002-11-26", "100050006012"),
            ("Vinay Shekhawat", "2004-08-15", "100050006013"),
            ("Aparna Shenoy", "2003-04-22", "100050006014"),
            ("Rajeev Namboodiri", "2002-07-05", "100050006015"),
            ("Geeta Solanki", "2004-10-29", "100050006016"),
            ("Sundeep Bauri", "2003-06-12", "100050006017"),
            ("Namrata Goswami", "2002-01-17", "100050006018"),
            ("Dinesh Rathod", "2004-12-03", "100050006019"),
            ("Chitra Natarajan", "2003-09-08", "100050006020"),
            ("Mayur Chitnis", "2002-03-24", "100050006021"),
            ("Sonali Mahajan", "2004-05-30", "100050006022"),
            ("Vivek Anandan", "2003-11-13", "100050006023"),
            ("Preeti Kaushik", "2002-08-26", "100050006024"),
            ("Nitin Lokhande", "2004-01-19", "100050006025"),
            ("Sowmya Raman", "2003-07-07", "100050006026"),
        ]

        for idx, (r_name, r_dob, r_apaar) in enumerate(rejected_names):
            col = created_colleges[idx % len(created_colleges)]
            reason = rejected_reasons[idx % len(rejected_reasons)]
            student = Student.objects.create(
                apaar_id=r_apaar,
                full_name=r_name,
                dob=r_dob,
                course=courses[idx % len(courses)],
                year=years[idx % len(years)],
                email=f"{r_name.lower().replace(' ', '.')}@student.ac.in",
                phone=f"96{idx+10:02d}789012",
                college=col,
                status='REJECTED',
                rejection_reason=reason
            )
            student.record_rejection(reason)
            student.save(update_fields=['rejection_history'])
            user = User.objects.create_user(
                apaar_id=r_apaar,
                email=student.email,
                phone=student.phone,
                role='STUDENT'
            )
            student.user = user
            student.save(update_fields=['user'])
            student_count += 1

        # 4. Audit Log Entries
        AuditLog.objects.create(
            actor="admin@aicte.gov.in",
            role="ADMIN",
            action="SYSTEM_INIT",
            target="APAAR Verify Platform",
            ip="127.0.0.1"
        )
        for col in created_colleges:
            AuditLog.objects.create(
                actor="admin@aicte.gov.in",
                role="ADMIN",
                action="COLLEGE_APPROVED",
                target=f"College: {col.name} ({col.aicte_code})",
                ip="127.0.0.1"
            )

        self.stdout.write(self.style.SUCCESS(f"\nSuccessfully seeded {student_count} students across 6 approved colleges!"))
        
        # Print login credentials
        self.stdout.write("\n" + "="*70)
        self.stdout.write(self.style.SUCCESS("  CREDENTIALS FOR APAAR VERIFY PLATFORM (AICTE)"))
        self.stdout.write("="*70)
        self.stdout.write("1. AICTE ADMIN LOGIN:")
        self.stdout.write("   Email    : admin@aicte.gov.in")
        self.stdout.write("   Password : AdminPassword@123")
        self.stdout.write("-" * 70)
        self.stdout.write("2. APPROVED COLLEGES LOGIN (Password for all: CollegePassword@123):")
        for col in created_colleges:
            self.stdout.write(f"   - {col.name} ({col.state})")
            self.stdout.write(f"     Email: {col.email}")
        self.stdout.write("-" * 70)
        self.stdout.write("3. PENDING COLLEGE (Test approval workflow):")
        self.stdout.write("   - Sardar Vallabhbhai National Institute of Technology (Gujarat)")
        self.stdout.write("     Email: svnit@aicte.edu.in | Password: CollegePassword@123")
        self.stdout.write("-" * 70)
        self.stdout.write("4. SAMPLE STUDENTS (Log in via APAAR ID + OTP):")
        self.stdout.write("   - [VERIFIED] Aarav Sharma     : APAAR ID 1000 2000 3001")
        self.stdout.write("   - [VERIFIED] Priya Patel      : APAAR ID 1000 2000 3002")
        self.stdout.write("   - [VERIFIED] Rohan Deshmukh   : APAAR ID 1000 2000 3003")
        self.stdout.write("   - [PENDING]  Kavita Nair      : APAAR ID 1000 3000 4001")
        self.stdout.write("   - [REJECTED] Vikrant Rathi    : APAAR ID 1000 5000 6001")
        self.stdout.write("   (Demo OTP is shown in API response & printed in server console)")
        self.stdout.write("=" * 70 + "\n")

