"""创建测试用户脚本"""
import sys
sys.path.insert(0, '/Users/test/AI中心/05-项目空间/xingyu-h5/backend')

from sqlalchemy.orm import Session
from app.core.database import engine, SessionLocal
from app.models.user import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_test_user():
    db = SessionLocal()
    try:
        # 检查是否已存在测试用户
        existing_user = db.query(User).filter(User.username == "test").first()
        if existing_user:
            print(f"✅ 测试用户已存在")
            print(f"用户名: {existing_user.username}")
            print(f"邮箱: {existing_user.email}")
            return existing_user

        # 创建测试用户
        hashed_password = pwd_context.hash("123456")
        test_user = User(
            username="test",
            email="test@xingyu.app",
            hashed_password=hashed_password,
            is_active=True
        )

        db.add(test_user)
        db.commit()
        db.refresh(test_user)

        print(f"✅ 测试用户创建成功！")
        print(f"用户ID: {test_user.id}")
        print(f"用户名: {test_user.username}")
        print(f"邮箱: {test_user.email}")
        print(f"密码: 123456")

        return test_user

    except Exception as e:
        print(f"❌ 创建用户失败: {e}")
        db.rollback()
        return None
    finally:
        db.close()

if __name__ == "__main__":
    create_test_user()
