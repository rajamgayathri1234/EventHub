import os, bcrypt, jwt
from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from database import database

import os
from dotenv import load_dotenv

load_dotenv()
secret=os.environ['SECRET_KEY']
if len(secret)<32: raise RuntimeError('Set SECRET_KEY to a random string of at least 32 characters')
bearer=HTTPBearer()
def hash_password(p): return bcrypt.hashpw(p.encode(),bcrypt.gensalt()).decode()
def verify_password(p,h): return len(p.encode())<=72 and bcrypt.checkpw(p.encode(),h.encode())
def create_access_token(u): return jwt.encode({'sub':str(u['id']),'exp':datetime.now(timezone.utc)+timedelta(hours=8)},secret,algorithm='HS256')
def get_current_user(credentials=Depends(bearer)):
    try: uid=int(jwt.decode(credentials.credentials,secret,algorithms=['HS256'],options={'require':['exp','sub']})['sub'])
    except (jwt.InvalidTokenError, ValueError) as e:
        print("JWT ERROR:", str(e))
        raise HTTPException(
        status_code=401,
        detail="Invalid or expired token"
    )
    with database() as c:
        c.execute('SELECT id,name,email,role FROM users WHERE id=%s AND is_active=TRUE',(uid,)); u=c.fetchone()
    if not u: raise HTTPException(401,'Account unavailable')
    return u
def require_role(role):
    def check(u=Depends(get_current_user)):
        if u['role']!=role: raise HTTPException(403,'Access denied')
        return u
    return check
