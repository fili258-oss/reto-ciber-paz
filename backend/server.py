from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models for Game
class Player(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    coins: int = 0
    level1_score: int = 0
    level2_score: int = 0
    level3_score: int = 0
    level2_unlocked: bool = False
    level3_unlocked: bool = False
    skins_owned: List[str] = Field(default_factory=lambda: ["default"])
    current_skin: str = "default"
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PlayerCreate(BaseModel):
    name: str

class PlayerUpdate(BaseModel):
    coins: Optional[int] = None
    level1_score: Optional[int] = None
    level2_score: Optional[int] = None
    level3_score: Optional[int] = None
    level2_unlocked: Optional[bool] = None
    level3_unlocked: Optional[bool] = None
    skins_owned: Optional[List[str]] = None
    current_skin: Optional[str] = None

class GameStats(BaseModel):
    total_players: int = 0
    total_games_played: int = 0

class LevelResult(BaseModel):
    player_id: str
    level: int
    score: int
    coins_earned: int

# Game Content
PHISHING_MESSAGES = {
    "bad": [
        {"text": "Cuenta bloqueada, clic aquí", "explanation": "Mensaje de miedo falso para robarte datos"},
        {"text": "Gana premio ahora", "explanation": "Los premios fáciles suelen ser estafas"},
        {"text": "Actualiza tu banco aquí", "explanation": "Tu banco nunca pide datos por enlace"},
        {"text": "Contraseña expirada, entrar", "explanation": "Intento de robo de contraseña"},
        {"text": "Factura pendiente, pagar", "explanation": "Estafa común de facturas falsas"},
        {"text": "Video privado tuyo", "explanation": "Amenaza falsa para extorsión"}
    ],
    "good": [
        {"text": "¡Feliz cumpleaños!", "explanation": "Mensaje personal genuino"},
        {"text": "Reunión a las 3pm", "explanation": "Comunicación de trabajo normal"},
        {"text": "Foto del paseo", "explanation": "Compartir contenido personal"},
        {"text": "Oferta en la tienda local", "explanation": "Promoción comercial legítima"},
        {"text": "Nos vemos mañana", "explanation": "Mensaje casual entre conocidos"}
    ]
}

CYBERBULLYING_MESSAGES = {
    "bullying": [
        {"text": "Eres un perdedor", "explanation": "Insulto directo - es ciberacoso"},
        {"text": "Nadie te quiere", "explanation": "Acoso emocional - es ciberacoso"},
        {"text": "Te voy a encontrar", "explanation": "Amenaza directa - es ciberacoso"},
        {"text": "No sirves para nada", "explanation": "Comentario ofensivo - es ciberacoso"},
        {"text": "Jaja, eres ridículo", "explanation": "Burla malintencionada - es ciberacoso"}
    ],
    "normal": [
        {"text": "¡Qué bien lo hiciste!", "explanation": "Mensaje de apoyo positivo"},
        {"text": "Vamos a jugar", "explanation": "Invitación amistosa"},
        {"text": "Te apoyo siempre", "explanation": "Mensaje de apoyo"},
        {"text": "Eres un gran amigo", "explanation": "Comentario positivo"},
        {"text": "Me encanta tu trabajo", "explanation": "Elogio genuino"}
    ]
}

FAKE_NEWS_MESSAGES = {
    "fake": [
        {"text": "Beber cloro cura enfermedades", "explanation": "Información médica falsa y peligrosa"},
        {"text": "El fin del mundo será mañana", "explanation": "Noticia alarmista sin fundamento"},
        {"text": "Regalan celulares por llenar encuesta", "explanation": "Estafa común en redes sociales"},
        {"text": "Nueva ley prohíbe usar internet de noche", "explanation": "Información gubernamental falsa"},
        {"text": "Artista famoso murió (pero está vivo)", "explanation": "Rumor falso sobre celebridades"},
        {"text": "Vacunas causan autismo", "explanation": "Mito médico desmentido científicamente"},
        {"text": "Agua con limón cura el cáncer", "explanation": "Cura milagrosa sin evidencia científica"}
    ],
    "real": [
        {"text": "Se inaugura nuevo parque en la ciudad", "explanation": "Noticia local verificable"},
        {"text": "Vacunarse ayuda a prevenir enfermedades", "explanation": "Información médica respaldada por ciencia"},
        {"text": "Campaña de reforestación en Pasto", "explanation": "Iniciativa ambiental real"},
        {"text": "Festival cultural este fin de semana", "explanation": "Evento público verificable"},
        {"text": "Nueva tecnología mejora la educación", "explanation": "Avance tecnológico documentado"},
        {"text": "Biblioteca ofrece cursos gratuitos", "explanation": "Servicio público real"},
        {"text": "Investigadores desarrollan nueva medicina", "explanation": "Noticia científica con fuentes"}
    ]
}

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Guardianes de la CiberPaz API"}

# Player Management
@api_router.post("/players", response_model=Player)
async def create_player(player_data: PlayerCreate):
    # Check if player already exists
    existing_player = await db.players.find_one({"name": player_data.name})
    if existing_player:
        return Player(**existing_player)
    
    player = Player(name=player_data.name)
    await db.players.insert_one(player.dict())
    
    # Update total players count
    await db.game_stats.update_one(
        {},
        {"$inc": {"total_players": 1}},
        upsert=True
    )
    
    return player

@api_router.get("/players/{player_id}", response_model=Player)
async def get_player(player_id: str):
    player = await db.players.find_one({"id": player_id})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    return Player(**player)

@api_router.put("/players/{player_id}", response_model=Player)
async def update_player(player_id: str, update_data: PlayerUpdate):
    player = await db.players.find_one({"id": player_id})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    
    update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
    await db.players.update_one({"id": player_id}, {"$set": update_dict})
    
    updated_player = await db.players.find_one({"id": player_id})
    return Player(**updated_player)

# Game Stats
@api_router.get("/stats", response_model=GameStats)
async def get_game_stats():
    stats = await db.game_stats.find_one({})
    if not stats:
        return GameStats()
    return GameStats(**stats)

# Level Management
@api_router.post("/level-complete")
async def complete_level(result: LevelResult):
    player = await db.players.find_one({"id": result.player_id})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    
    update_data = {}
    
    if result.level == 1:
        update_data["level1_score"] = max(player.get("level1_score", 0), result.score)
        update_data["coins"] = player.get("coins", 0) + result.coins_earned
        
        # Unlock level 2 if score >= 10
        if result.score >= 10:
            update_data["level2_unlocked"] = True
    
    elif result.level == 2:
        update_data["level2_score"] = max(player.get("level2_score", 0), result.score)
        update_data["coins"] = player.get("coins", 0) + result.coins_earned
        
        # Unlock level 3 if score >= 5
        if result.score >= 5:
            update_data["level3_unlocked"] = True
    
    elif result.level == 3:
        update_data["level3_score"] = max(player.get("level3_score", 0), result.score)
        update_data["coins"] = player.get("coins", 0) + result.coins_earned
    
    await db.players.update_one({"id": result.player_id}, {"$set": update_data})
    await db.game_stats.update_one({}, {"$inc": {"total_games_played": 1}}, upsert=True)
    
    return {"success": True, "data": update_data}

# Game Content
@api_router.get("/phishing-messages")
async def get_phishing_messages():
    return PHISHING_MESSAGES

@api_router.get("/cyberbullying-messages")
async def get_cyberbullying_messages():
    return CYBERBULLYING_MESSAGES

@api_router.get("/fake-news-messages")
async def get_fake_news_messages():
    return FAKE_NEWS_MESSAGES

# Store Management
@api_router.get("/store/skins")
async def get_store_skins():
    return {
        "skins": [
            {"id": "default", "name": "Guardián Básico", "price": 0, "description": "El guardián original"},
            {"id": "cyber_knight", "name": "Caballero Cibernético", "price": 50, "description": "Un guerrero digital"},
            {"id": "code_ninja", "name": "Ninja del Código", "price": 100, "description": "Sigiloso y tecnológico"},
            {"id": "rainbow_guardian", "name": "Guardián Arcoíris", "price": 150, "description": "Colorido y alegre"},
            {"id": "fire_protector", "name": "Protector de Fuego", "price": 200, "description": "Ardiente defensor"}
        ]
    }

@api_router.post("/store/buy-skin")
async def buy_skin(data: dict):
    player_id = data.get("player_id")
    skin_id = data.get("skin_id")
    
    player = await db.players.find_one({"id": player_id})
    if not player:
        raise HTTPException(status_code=404, detail="Player not found")
    
    # Get skin info
    store_data = await get_store_skins()
    skin = next((s for s in store_data["skins"] if s["id"] == skin_id), None)
    if not skin:
        raise HTTPException(status_code=404, detail="Skin not found")
    
    # Check if already owned
    if skin_id in player.get("skins_owned", []):
        return {"success": False, "message": "Ya tienes esta skin"}
    
    # Check if has enough coins
    if player.get("coins", 0) < skin["price"]:
        return {"success": False, "message": "No tienes suficientes monedas"}
    
    # Buy skin
    new_coins = player.get("coins", 0) - skin["price"]
    new_skins = player.get("skins_owned", []) + [skin_id]
    
    await db.players.update_one(
        {"id": player_id}, 
        {"$set": {"coins": new_coins, "skins_owned": new_skins}}
    )
    
    return {"success": True, "message": "Skin comprada exitosamente"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()