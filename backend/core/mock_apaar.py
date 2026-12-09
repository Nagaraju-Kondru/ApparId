"""
Mock APAAR / DigiLocker Service Interface and Implementation.
All India Council for Technical Education (AICTE)
"""
from abc import ABC, abstractmethod
from datetime import datetime, date
import re

class ApaarVerificationServiceInterface(ABC):
    @abstractmethod
    def verify(self, apaar_id: str, name: str, dob: str | date, force_live: bool = False, simulate_gateway: str = None) -> dict:
        """
        Verify student credentials against APAAR registry.
        Returns:
            dict: {
                "valid": bool | None,
                "status": "VERIFIED" | "PENDING" | "REJECTED",
                "reason": str or None,
                "record": dict or None
            }
        """
        pass


class MockApaarService(ApaarVerificationServiceInterface):
    """
    Simulated national APAAR / DigiLocker Registry with 32 fixed mock identities.
    Supports authentic PENDING states caused by registry network delay,
    rate-limiting, or async queue processing.
    """

    MOCK_REGISTRY = {
        "100020003001": {"name": "Aarav Sharma", "dob": "2003-05-14", "gender": "M", "father_name": "Rajesh Sharma"},
        "100020003002": {"name": "Priya Patel", "dob": "2004-02-19", "gender": "F", "father_name": "Mukesh Patel"},
        "100020003003": {"name": "Rohan Deshmukh", "dob": "2002-11-08", "gender": "M", "father_name": "Sanjay Deshmukh"},
        "100020003004": {"name": "Ananya Reddy", "dob": "2003-08-23", "gender": "F", "father_name": "Venkatesh Reddy"},
        "100020003005": {"name": "Aditya Verma", "dob": "2004-01-30", "gender": "M", "father_name": "Ashok Verma"},
        "100020003006": {"name": "Sneha Kulkarni", "dob": "2003-09-12", "gender": "F", "father_name": "Prakash Kulkarni"},
        "100020003007": {"name": "Karthik Iyer", "dob": "2002-07-04", "gender": "M", "father_name": "Subramanian Iyer"},
        "100020003008": {"name": "Divya Nair", "dob": "2004-04-17", "gender": "F", "father_name": "Gopinath Nair"},
        "100020003009": {"name": "Vikram Singh Chauhan", "dob": "2003-12-01", "gender": "M", "father_name": "Devendra Singh"},
        "100020003010": {"name": "Pooja Hegde", "dob": "2003-03-25", "gender": "F", "father_name": "Manjunath Hegde"},
        "100020003011": {"name": "Rahul Banerjee", "dob": "2002-10-15", "gender": "M", "father_name": "Soumitra Banerjee"},
        "100020003012": {"name": "Neha Gupta", "dob": "2004-06-20", "gender": "F", "father_name": "Sunil Gupta"},
        "100020003013": {"name": "Siddharth Rao", "dob": "2003-04-11", "gender": "M", "father_name": "Kishore Rao"},
        "100020003014": {"name": "Kavya Swaminathan", "dob": "2004-09-05", "gender": "F", "father_name": "Swaminathan R"},
        "100020003015": {"name": "Arjun Mehta", "dob": "2002-08-29", "gender": "M", "father_name": "Hitesh Mehta"},
        "100020003016": {"name": "Isha Joshi", "dob": "2003-01-18", "gender": "F", "father_name": "Milind Joshi"},
        "100020003017": {"name": "Manish Kumar", "dob": "2004-07-09", "gender": "M", "father_name": "Santosh Kumar"},
        "100020003018": {"name": "Tanvi Patil", "dob": "2003-10-27", "gender": "F", "father_name": "Ganesh Patil"},
        "100020003019": {"name": "Gaurav Sen", "dob": "2002-06-13", "gender": "M", "father_name": "Debabrata Sen"},
        "100020003020": {"name": "Deepika Bhatt", "dob": "2004-03-02", "gender": "F", "father_name": "Harish Bhatt"},
        "100020003021": {"name": "Varun Nambiar", "dob": "2003-11-22", "gender": "M", "father_name": "Ramesh Nambiar"},
        "100020003022": {"name": "Anjali Tripathi", "dob": "2002-12-05", "gender": "F", "father_name": "Brijesh Tripathi"},
        "100020003023": {"name": "Abhishek Mishra", "dob": "2004-05-16", "gender": "M", "father_name": "Alok Mishra"},
        "100020003024": {"name": "Meera Pillai", "dob": "2003-07-31", "gender": "F", "father_name": "Suresh Pillai"},
        "100020003025": {"name": "Rishabh Jain", "dob": "2002-09-09", "gender": "M", "father_name": "Pawan Jain"},
        "100020003026": {"name": "Sanya Malhotra", "dob": "2004-10-12", "gender": "F", "father_name": "Naresh Malhotra"},
        "100020003027": {"name": "Tarun Saxena", "dob": "2003-02-14", "gender": "M", "father_name": "Pradeep Saxena"},
        "100020003028": {"name": "Bhavna Yadav", "dob": "2002-04-28", "gender": "F", "father_name": "Dharmendra Yadav"},
        "100020003029": {"name": "Naveen Choudhary", "dob": "2004-08-07", "gender": "M", "father_name": "Mahipal Choudhary"},
        "100020003030": {"name": "Shreya Mukherjee", "dob": "2003-06-17", "gender": "F", "father_name": "Tapan Mukherjee"},
        "100020003031": {"name": "Harshvardhan Rane", "dob": "2002-05-21", "gender": "M", "father_name": "Vijay Rane"},
        "100020003032": {"name": "Lavanya Krishnan", "dob": "2004-11-30", "gender": "F", "father_name": "Krishnan S"},
        
        # Pending IDs (e.g. 100030004001 .. 4024) that simulate real registry sync delay
        "100030004001": {"name": "Kavita Nair", "dob": "2004-03-15", "gender": "F", "father_name": "Gopalan Nair"},
        "100030004002": {"name": "Mohit Singhania", "dob": "2003-07-22", "gender": "M", "father_name": "Vijay Singhania"},
        "100030004003": {"name": "Aishwarya Ramaswamy", "dob": "2002-11-19", "gender": "F", "father_name": "Ramaswamy T"},
    }

    @staticmethod
    def _normalize_name(name: str) -> str:
        if not name:
            return ""
        return re.sub(r'[^a-zA-Z0-9\s]', '', name.strip().lower())

    @staticmethod
    def _normalize_dob(dob: str | date) -> str:
        if isinstance(dob, (datetime, date)):
            return dob.strftime("%Y-%m-%d")
        return str(dob).strip()

    def verify(self, apaar_id: str, name: str, dob: str | date, force_live: bool = False, simulate_gateway: str = None) -> dict:
        clean_id = re.sub(r'[\s\-]', '', str(apaar_id).strip())

        # Check for simulated API slow/down or delay
        if not force_live:
            if simulate_gateway in ['slow', 'down', 'busy']:
                return {
                    "valid": None,
                    "status": "PENDING",
                    "reason": "National Registry Gateway timeout (HTTP 504 / busy). Record held in verification queue.",
                    "record": None
                }
            # Specific ID range that defaults to PENDING until 'Verify now' is triggered
            if clean_id.startswith('10003'):
                return {
                    "valid": None,
                    "status": "PENDING",
                    "reason": "National Registry Sync in progress. Awaiting batch verification clearance.",
                    "record": None
                }
        
        # Live Check 1: Record existence (Check Database ApaarRegistryRecord first, then mock dictionary)
        rec = None
        try:
            from core.models import ApaarRegistryRecord
            db_record = ApaarRegistryRecord.objects.filter(apaar_id=clean_id).first()
            if db_record:
                rec = {
                    "name": db_record.full_name,
                    "dob": db_record.dob.strftime("%Y-%m-%d") if hasattr(db_record.dob, 'strftime') else str(db_record.dob),
                    "gender": db_record.gender,
                    "father_name": db_record.father_name
                }
        except Exception:
            pass

        if not rec and clean_id in self.MOCK_REGISTRY:
            rec = self.MOCK_REGISTRY[clean_id]

        if not rec:
            return {
                "valid": False,
                "status": "REJECTED",
                "reason": "APAAR ID not found in DigiLocker/APAAR registry.",
                "record": None
            }
        
        # Live Check 2: Name match
        norm_input_name = self._normalize_name(name)
        norm_rec_name = self._normalize_name(rec["name"])
        
        input_tokens = set(norm_input_name.split())
        rec_tokens = set(norm_rec_name.split())
        
        if not (norm_input_name == norm_rec_name or (input_tokens and input_tokens.issubset(rec_tokens)) or (rec_tokens and rec_tokens.issubset(input_tokens))):
            return {
                "valid": False,
                "status": "REJECTED",
                "reason": f"Name does not match APAAR record. Expected '{rec['name']}', received '{name}'.",
                "record": rec
            }

        # Live Check 3: DOB match
        norm_input_dob = self._normalize_dob(dob)
        if norm_input_dob != rec["dob"]:
            return {
                "valid": False,
                "status": "REJECTED",
                "reason": f"Date of Birth does not match APAAR record. Expected '{rec['dob']}', received '{norm_input_dob}'.",
                "record": rec
            }

        # Passed all checks
        return {
            "valid": True,
            "status": "VERIFIED",
            "reason": None,
            "record": rec
        }


# Singleton instance accessible project-wide
apaar_service = MockApaarService()
