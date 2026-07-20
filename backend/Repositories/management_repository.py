from sqlalchemy.orm import Session
from models import Corporate, Region, District, Store
from datetime import datetime

class ManagementRepository:
    # -------------------------------------------------------------
    # Corporate CRUD
    # -------------------------------------------------------------
    @staticmethod
    def get_all_corporates(db: Session):
        return db.query(Corporate).order_by(Corporate.id.asc()).all()

    @staticmethod
    def get_corporate_by_id(db: Session, corp_id: int):
        return db.query(Corporate).filter(Corporate.id == corp_id).first()

    @staticmethod
    def create_corporate(db: Session, data: dict):
        corp = Corporate(
            corporate_code=data["corporate_code"],
            corporate_name=data["corporate_name"]
        )
        db.add(corp)
        db.commit()
        db.refresh(corp)
        return corp

    @staticmethod
    def update_corporate(db: Session, corp_id: int, data: dict):
        corp = db.query(Corporate).filter(Corporate.id == corp_id).first()
        if corp:
            corp.corporate_code = data.get("corporate_code", corp.corporate_code)
            corp.corporate_name = data.get("corporate_name", corp.corporate_name)
            db.commit()
            db.refresh(corp)
            return corp
        return None

    @staticmethod
    def delete_corporate(db: Session, corp_id: int):
        corp = db.query(Corporate).filter(Corporate.id == corp_id).first()
        if corp:
            db.delete(corp)
            db.commit()
            return True
        return False

    # -------------------------------------------------------------
    # Region CRUD
    # -------------------------------------------------------------
    @staticmethod
    def get_all_regions(db: Session):
        return db.query(Region).order_by(Region.id.asc()).all()

    @staticmethod
    def get_region_by_id(db: Session, region_id: int):
        return db.query(Region).filter(Region.id == region_id).first()

    @staticmethod
    def create_region(db: Session, data: dict):
        region = Region(
            corporate_id=data.get("corporate_id", 1),
            region_code=data["region_code"],
            region_name=data["region_name"],
            manager_name=data.get("manager_name", "")
        )
        db.add(region)
        db.commit()
        db.refresh(region)
        return region

    @staticmethod
    def update_region(db: Session, region_id: int, data: dict):
        region = db.query(Region).filter(Region.id == region_id).first()
        if region:
            region.region_code = data.get("region_code", region.region_code)
            region.region_name = data.get("region_name", region.region_name)
            region.manager_name = data.get("manager_name", region.manager_name)
            db.commit()
            db.refresh(region)
            return region
        return None

    @staticmethod
    def delete_region(db: Session, region_id: int):
        region = db.query(Region).filter(Region.id == region_id).first()
        if region:
            db.delete(region)
            db.commit()
            return True
        return False

    # -------------------------------------------------------------
    # District CRUD
    # -------------------------------------------------------------
    @staticmethod
    def get_all_districts(db: Session):
        return db.query(District).order_by(District.id.asc()).all()

    @staticmethod
    def get_district_by_id(db: Session, district_id: int):
        return db.query(District).filter(District.id == district_id).first()

    @staticmethod
    def create_district(db: Session, data: dict):
        district = District(
            region_id=data["region_id"],
            district_code=data["district_code"],
            district_name=data["district_name"],
            manager_name=data.get("manager_name", "")
        )
        db.add(district)
        db.commit()
        db.refresh(district)
        return district

    @staticmethod
    def update_district(db: Session, district_id: int, data: dict):
        district = db.query(District).filter(District.id == district_id).first()
        if district:
            district.region_id = data.get("region_id", district.region_id)
            district.district_code = data.get("district_code", district.district_code)
            district.district_name = data.get("district_name", district.district_name)
            district.manager_name = data.get("manager_name", district.manager_name)
            db.commit()
            db.refresh(district)
            return district
        return None

    @staticmethod
    def delete_district(db: Session, district_id: int):
        district = db.query(District).filter(District.id == district_id).first()
        if district:
            db.delete(district)
            db.commit()
            return True
        return False

    # -------------------------------------------------------------
    # Store CRUD
    # -------------------------------------------------------------
    @staticmethod
    def get_all_stores(db: Session):
        return db.query(Store).order_by(Store.id.asc()).all()

    @staticmethod
    def get_store_by_id(db: Session, store_id: int):
        return db.query(Store).filter(Store.id == store_id).first()

    @staticmethod
    def create_store(db: Session, data: dict):
        now = datetime.utcnow()
        store = Store(
            district_id=data["district_id"],
            store_code=data["store_code"],
            store_name=data["store_name"],
            city=data.get("city", "Demo City"),
            address=data.get("address", ""),
            manager_name=data.get("manager_name", ""),
            opened_on=data.get("opened_on", now.date()),
            status=data.get("status", "ACTIVE")
        )
        db.add(store)
        db.commit()
        db.refresh(store)
        return store

    @staticmethod
    def update_store(db: Session, store_id: int, data: dict):
        store = db.query(Store).filter(Store.id == store_id).first()
        if store:
            store.district_id = data.get("district_id", store.district_id)
            store.store_code = data.get("store_code", store.store_code)
            store.store_name = data.get("store_name", store.store_name)
            store.city = data.get("city", store.city)
            store.address = data.get("address", store.address)
            store.manager_name = data.get("manager_name", store.manager_name)
            store.status = data.get("status", store.status)
            db.commit()
            db.refresh(store)
            return store
        return None

    @staticmethod
    def delete_store(db: Session, store_id: int):
        store = db.query(Store).filter(Store.id == store_id).first()
        if store:
            db.delete(store)
            db.commit()
            return True
        return False
