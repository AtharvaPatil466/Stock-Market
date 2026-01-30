import asyncio
from prisma import Prisma

async def main():
    db = Prisma()
    await db.connect()
    users = await db.user.find_many()
    print(f"Found {len(users)} users.")
    for u in users:
        print(f"User: {u.email}, Hash starts with: {u.password[:10]}")
    await db.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
