from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI, HTTPException
from sqlmodel import Session, select, SQLModel

from models import engine, Inventory

app = FastAPI()

# Ensure tables exist before serving requests
SQLModel.metadata.create_all(engine)


@app.get("/inventory", response_model=list[Inventory])
def read_inventory():
    with Session(engine) as session:
        statement = select(Inventory)
        inventory_list = session.exec(statement).all()
        # Return empty list when there is no data; UI can render a friendly "no records" state.
        return inventory_list


@app.get("/inventory/{item_id}", response_model=Inventory)
def read_inventory_item(item_id: int):
    with Session(engine) as session:
        item = session.get(Inventory, item_id)
        if not item:
            raise HTTPException(status_code=404, detail="Inventory item not found")
        return item

@app.delete("/inventory/{item_id}")
def delete_item(item_id: int):
    with Session(engine) as session:
        statement = select(Inventory).where(Inventory.id == item_id)
        record = session.exec(statement).first()
        if not record:
            raise HTTPException(status_code=404, detail="Inventory item not found")
        session.delete(record)
        session.commit()
        return {"success": True, "id": item_id}

# Serve frontend from root path so / shows index.html
app.mount("/", StaticFiles(directory="static", html=True), name="static")