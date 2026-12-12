from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.config import settings
from app.database import Base, engine, get_db
from app.dependencies import current_user
from app.models import Order, OrderItem, Product, User
from app.schemas import LoginIn, OrderIn, OrderOut, ProductOut, RegisterIn, TokenOut, UserOut
from app.security import create_token, hash_password, verify_password

SEED = [
    ("everyday-tote", "The Everyday Tote", "Bags", "A quietly capable carryall in heavyweight organic cotton.", 6800, "photo-1590874103328-eac38a683ce7", "Olive", True),
    ("studio-sweater", "Studio Knit", "Clothing", "A relaxed merino blend, made for in-between hours.", 14800, "photo-1576566588028-4147f3842f27", "Oatmeal", True),
    ("arc-sunglasses", "Arc Sunglasses", "Accessories", "Sculptural acetate frames with soft smoke lenses.", 9200, "photo-1511499767150-a48a237f0083", "Tortoise", True),
    ("weekend-shirt", "Weekend Shirt", "Clothing", "An easy linen-cotton layer with a naturally lived-in feel.", 11200, "photo-1598033129183-c4f50c736f10", "Stone", False),
    ("form-crossbody", "Form Crossbody", "Bags", "A compact, hands-free silhouette with considered storage.", 12600, "photo-1548036328-c9fa89d128fa", "Chestnut", False),
    ("daily-cuff", "Daily Cuff", "Accessories", "A polished brass cuff with a soft brushed finish.", 7400, "photo-1611652022419-a9419f74343d", "Brushed brass", False),
    ("canvas-cap", "Field Cap", "Accessories", "A six-panel cap in washed cotton canvas.", 4800, "photo-1588850561407-ed78c282e89b", "Ecru", False),
    ("relaxed-trouser", "Relaxed Trouser", "Clothing", "An easy drape and a clean line, cut for everyday wear.", 13800, "photo-1473966968600-fa801b869a1a", "Espresso", False),
]

def image_url(photo: str) -> str:
    return f"https://images.unsplash.com/{photo}?auto=format&fit=crop&w=900&q=85"

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with Session(engine) as db:
        for slug, name, category, description, price, photo, color, featured in SEED:
            if not db.scalar(select(Product).where(Product.slug == slug)):
                db.add(Product(slug=slug, name=name, category=category, description=description,
                               price_cents=price, image_url=image_url(photo), color=color, featured=featured))
        db.commit()
    yield

app = FastAPI(title="LuxeCart API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=[settings.frontend_origin],
                   allow_credentials=True, allow_methods=["GET", "POST"], allow_headers=["*"])

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "LuxeCart"}

@app.get("/api/products", response_model=list[ProductOut])
def products(category: str | None = None, search: str | None = None, db: Session = Depends(get_db)):
    query = select(Product).order_by(Product.featured.desc(), Product.id)
    if category and category.lower() != "all":
        query = query.where(Product.category == category)
    if search:
        query = query.where(Product.name.ilike(f"%{search.strip()}%"))
    return list(db.scalars(query))

@app.post("/api/auth/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = str(data.email).lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(name=data.name.strip(), email=email, password_hash=hash_password(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return TokenOut(access_token=create_token(user.id))

@app.post("/api/auth/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == str(data.email).lower()))
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    return TokenOut(access_token=create_token(user.id))

@app.get("/api/auth/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user

@app.post("/api/orders", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderIn, db: Session = Depends(get_db), user: User = Depends(current_user)):
    order = Order(user_id=user.id, total_cents=0)
    total = 0
    for line in data.items:
        product = db.get(Product, line.product_id)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {line.product_id} was not found")
        total += product.price_cents * line.quantity
        order.items.append(OrderItem(product_id=product.id, product_name=product.name,
                                     unit_price_cents=product.price_cents, quantity=line.quantity))
    order.total_cents = total
    db.add(order)
    db.commit()
    db.refresh(order)
    return order

@app.get("/api/orders", response_model=list[OrderOut])
def my_orders(db: Session = Depends(get_db), user: User = Depends(current_user)):
    query = select(Order).options(selectinload(Order.items)).where(Order.user_id == user.id).order_by(Order.created_at.desc())
    return list(db.scalars(query))
