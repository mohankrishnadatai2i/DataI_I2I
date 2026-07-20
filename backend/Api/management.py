from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel
from dependencies import get_db
from Services.management_service import ManagementService

router = APIRouter(prefix="/api/management", tags=["management"])

# -------------------------------------------------------------
# Pydantic Schemas
# -------------------------------------------------------------
class CorporateSchema(BaseModel):
    corporate_code: str
    corporate_name: str

class RegionSchema(BaseModel):
    corporate_id: Optional[int] = 1
    region_code: str
    region_name: str
    manager_name: Optional[str] = ""

class DistrictSchema(BaseModel):
    region_id: int
    district_code: str
    district_name: str
    manager_name: Optional[str] = ""

class StoreSchema(BaseModel):
    district_id: int
    store_code: str
    store_name: str
    city: Optional[str] = "Demo City"
    address: Optional[str] = ""
    manager_name: Optional[str] = ""
    status: Optional[str] = "ACTIVE"

# -------------------------------------------------------------
# Corporates Endpoints
# -------------------------------------------------------------
@router.get("/corporates")
def get_corporates(db: Session = Depends(get_db)):
    return ManagementService.list_corporates(db)

@router.post("/corporates")
def create_corporate(payload: CorporateSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.add_corporate(db, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.put("/corporates/{id}")
def update_corporate(id: int, payload: CorporateSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.edit_corporate(db, id, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.delete("/corporates/{id}")
def delete_corporate(id: int, db: Session = Depends(get_db)):
    try:
        ManagementService.delete_corporate(db, id)
        return {"success": True, "message": "Corporate deleted successfully"}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

# -------------------------------------------------------------
# Regions Endpoints
# -------------------------------------------------------------
@router.get("/regions")
def get_regions(db: Session = Depends(get_db)):
    return ManagementService.list_regions(db)

@router.post("/regions")
def create_region(payload: RegionSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.add_region(db, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.put("/regions/{id}")
def update_region(id: int, payload: RegionSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.edit_region(db, id, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.delete("/regions/{id}")
def delete_region(id: int, db: Session = Depends(get_db)):
    try:
        ManagementService.delete_region(db, id)
        return {"success": True, "message": "Region deleted successfully"}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

# -------------------------------------------------------------
# Districts Endpoints
# -------------------------------------------------------------
@router.get("/districts")
def get_districts(db: Session = Depends(get_db)):
    return ManagementService.list_districts(db)

@router.post("/districts")
def create_district(payload: DistrictSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.add_district(db, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.put("/districts/{id}")
def update_district(id: int, payload: DistrictSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.edit_district(db, id, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.delete("/districts/{id}")
def delete_district(id: int, db: Session = Depends(get_db)):
    try:
        ManagementService.delete_district(db, id)
        return {"success": True, "message": "District deleted successfully"}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

# -------------------------------------------------------------
# Stores Endpoints
# -------------------------------------------------------------
@router.get("/stores")
def get_stores(db: Session = Depends(get_db)):
    return ManagementService.list_stores(db)

@router.post("/stores")
def create_store(payload: StoreSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.add_store(db, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.put("/stores/{id}")
def update_store(id: int, payload: StoreSchema, db: Session = Depends(get_db)):
    try:
        return ManagementService.edit_store(db, id, payload.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@router.delete("/stores/{id}")
def delete_store(id: int, db: Session = Depends(get_db)):
    try:
        ManagementService.delete_store(db, id)
        return {"success": True, "message": "Store deleted successfully"}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
