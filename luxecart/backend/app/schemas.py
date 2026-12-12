from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ProductOut(BaseModel):
    id: int
    slug: str
    name: str
    category: str
    description: str
    price_cents: int
    image_url: str
    color: str
    featured: bool
    model_config = ConfigDict(from_attributes=True)


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    model_config = ConfigDict(from_attributes=True)


class OrderLineIn(BaseModel):
    product_id: int
    quantity: int = Field(ge=1, le=20)


class OrderIn(BaseModel):
    items: list[OrderLineIn] = Field(min_length=1, max_length=30)


class OrderItemOut(BaseModel):
    product_id: int
    product_name: str
    unit_price_cents: int
    quantity: int
    model_config = ConfigDict(from_attributes=True)


class OrderOut(BaseModel):
    id: int
    total_cents: int
    status: str
    created_at: datetime
    items: list[OrderItemOut]
    model_config = ConfigDict(from_attributes=True)
