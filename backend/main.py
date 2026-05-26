from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_methods=["*"],
    allow_headers=["*"],
)

games: dict = {}

WINNING_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],  # rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8],  # cols
    [0, 4, 8], [2, 4, 6],              # diagonals
]


def check_winner(board: list) -> Optional[str]:
    for combo in WINNING_COMBOS:
        a, b, c = combo
        if board[a] and board[a] == board[b] == board[c]:
            return board[a]
    if all(cell is not None for cell in board):
        return "draw"
    return None


def initial_state():
    return {
        "board": [None] * 9,
        "current_player": "X",
        "winner": None,
        "game_over": False,
        "winning_combo": None,
    }


class MoveRequest(BaseModel):
    position: int


@app.post("/game/new")
def new_game():
    game_id = str(uuid.uuid4())
    games[game_id] = initial_state()
    return {"game_id": game_id, **games[game_id]}


@app.get("/game/{game_id}")
def get_game(game_id: str):
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    return {"game_id": game_id, **games[game_id]}


@app.post("/game/{game_id}/move")
def make_move(game_id: str, move: MoveRequest):
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")

    game = games[game_id]

    if game["game_over"]:
        raise HTTPException(status_code=400, detail="Game is already over")
    if move.position < 0 or move.position > 8:
        raise HTTPException(status_code=400, detail="Position must be 0-8")
    if game["board"][move.position] is not None:
        raise HTTPException(status_code=400, detail="Cell already taken")

    game["board"][move.position] = game["current_player"]

    result = check_winner(game["board"])
    if result:
        game["game_over"] = True
        game["winner"] = result
        if result != "draw":
            for combo in WINNING_COMBOS:
                a, b, c = combo
                if game["board"][a] == game["board"][b] == game["board"][c] == result:
                    game["winning_combo"] = combo
                    break
    else:
        game["current_player"] = "O" if game["current_player"] == "X" else "X"

    return {"game_id": game_id, **game}


@app.post("/game/{game_id}/reset")
def reset_game(game_id: str):
    if game_id not in games:
        raise HTTPException(status_code=404, detail="Game not found")
    games[game_id] = initial_state()
    return {"game_id": game_id, **games[game_id]}
