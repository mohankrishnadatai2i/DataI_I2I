from sqlalchemy.orm import Session
from Repositories.management_repository import ManagementRepository

class ManagementService:
    # Corporates
    @staticmethod
    def list_corporates(db: Session):
        return ManagementRepository.get_all_corporates(db)

    @staticmethod
    def get_corporate(db: Session, corp_id: int):
        return ManagementRepository.get_corporate_by_id(db, corp_id)

    @staticmethod
    def add_corporate(db: Session, data: dict):
        if not data.get("corporate_code") or not data.get("corporate_name"):
            raise ValueError("Corporate Code and Name are required")
        return ManagementRepository.create_corporate(db, data)

    @staticmethod
    def edit_corporate(db: Session, corp_id: int, data: dict):
        updated = ManagementRepository.update_corporate(db, corp_id, data)
        if not updated:
            raise ValueError("Corporate not found")
        return updated

    @staticmethod
    def delete_corporate(db: Session, corp_id: int):
        success = ManagementRepository.delete_corporate(db, corp_id)
        if not success:
            raise ValueError("Corporate not found or cannot be deleted")
        return True

    # Regions
    @staticmethod
    def list_regions(db: Session):
        return ManagementRepository.get_all_regions(db)

    @staticmethod
    def get_region(db: Session, region_id: int):
        return ManagementRepository.get_region_by_id(db, region_id)

    @staticmethod
    def add_region(db: Session, data: dict):
        if not data.get("region_code") or not data.get("region_name"):
            raise ValueError("Region Code and Name are required")
        return ManagementRepository.create_region(db, data)

    @staticmethod
    def edit_region(db: Session, region_id: int, data: dict):
        updated = ManagementRepository.update_region(db, region_id, data)
        if not updated:
            raise ValueError("Region not found")
        return updated

    @staticmethod
    def delete_region(db: Session, region_id: int):
        success = ManagementRepository.delete_region(db, region_id)
        if not success:
            raise ValueError("Region not found or cannot be deleted")
        return True

    # Districts
    @staticmethod
    def list_districts(db: Session):
        return ManagementRepository.get_all_districts(db)

    @staticmethod
    def get_district(db: Session, district_id: int):
        return ManagementRepository.get_district_by_id(db, district_id)

    @staticmethod
    def add_district(db: Session, data: dict):
        if not data.get("region_id") or not data.get("district_code") or not data.get("district_name"):
            raise ValueError("Region ID, District Code, and Name are required")
        return ManagementRepository.create_district(db, data)

    @staticmethod
    def edit_district(db: Session, district_id: int, data: dict):
        updated = ManagementRepository.update_district(db, district_id, data)
        if not updated:
            raise ValueError("District not found")
        return updated

    @staticmethod
    def delete_district(db: Session, district_id: int):
        success = ManagementRepository.delete_district(db, district_id)
        if not success:
            raise ValueError("District not found or cannot be deleted")
        return True

    # Stores
    @staticmethod
    def list_stores(db: Session):
        return ManagementRepository.get_all_stores(db)

    @staticmethod
    def get_store(db: Session, store_id: int):
        return ManagementRepository.get_store_by_id(db, store_id)

    @staticmethod
    def add_store(db: Session, data: dict):
        if not data.get("district_id") or not data.get("store_code") or not data.get("store_name"):
            raise ValueError("District ID, Store Code, and Name are required")
        return ManagementRepository.create_store(db, data)

    @staticmethod
    def edit_store(db: Session, store_id: int, data: dict):
        updated = ManagementRepository.update_store(db, store_id, data)
        if not updated:
            raise ValueError("Store not found")
        return updated

    @staticmethod
    def delete_store(db: Session, store_id: int):
        success = ManagementRepository.delete_store(db, store_id)
        if not success:
            raise ValueError("Store not found or cannot be deleted")
        return True
