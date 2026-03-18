"""命盘解释API"""
from fastapi import APIRouter, HTTPException
import json
from pathlib import Path
from typing import Optional

router = APIRouter()

# 加载解释数据
EXPLANATION_FILE = Path(__file__).parent.parent / "data" / "astro_explanations.json"
STAR_COMBINATIONS_FILE = Path(__file__).parent.parent / "data" / "star_combinations.json"
TRANSFORMATIONS_FILE = Path(__file__).parent.parent / "data" / "transformations.json"

def load_explanations():
    """加载解释数据"""
    with open(EXPLANATION_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def load_star_combinations():
    """加载星曜组合数据"""
    with open(STAR_COMBINATIONS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def load_transformations():
    """加载四化数据"""
    with open(TRANSFORMATIONS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


@router.get("/stars")
def get_all_stars():
    """获取所有星曜解释"""
    try:
        data = load_explanations()
        return data["stars"]
    except FileNotFoundError:
        return {}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stars/{star_name}")
def get_star_explanation(star_name: str):
    """获取单个星曜解释"""
    try:
        data = load_explanations()
        stars = data["stars"]
        if star_name not in stars:
            raise HTTPException(status_code=404, detail="星曜不存在")
        return stars[star_name]
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="解释数据文件不存在")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/palaces")
def get_all_palaces():
    """获取所有宫位解释"""
    try:
        data = load_explanations()
        return data["palaces"]
    except FileNotFoundError:
        return {}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/palaces/{palace_name}")
def get_palace_explanation(palace_name: str):
    """获取单个宫位解释"""
    try:
        data = load_explanations()
        palaces = data["palaces"]
        if palace_name not in palaces:
            raise HTTPException(status_code=404, detail="宫位不存在")
        return palaces[palace_name]
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="解释数据文件不存在")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ========== 星曜组合 API ==========

@router.get("/star-combinations")
def get_star_combinations():
    """获取所有星曜组合解释"""
    try:
        data = load_star_combinations()
        return data["combinations"]
    except FileNotFoundError:
        return []
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/star-combinations/{star1}/{star2}")
def get_star_combination(star1: str, star2: str):
    """获取两个星曜的组合解释"""
    try:
        data = load_star_combinations()
        for combo in data["combinations"]:
            if set(combo["stars"]) == {star1, star2}:
                return combo
        raise HTTPException(status_code=404, detail="未找到该组合解释")
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="星曜组合数据不存在")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ========== 四化 API ==========

@router.get("/transformations")
def get_transformations():
    """获取所有四化解释"""
    try:
        data = load_transformations()
        return data["transformations"]
    except FileNotFoundError:
        return {}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/transformations/{transformation_name}")
def get_transformation_detail(transformation_name: str):
    """获取单个四化解释"""
    try:
        data = load_transformations()
        transformations = data["transformations"]
        if transformation_name not in transformations:
            raise HTTPException(status_code=404, detail="四化不存在")
        return transformations[transformation_name]
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="四化数据不存在")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/transformations/rules/{gan}")
def get_transformation_rule(gan: str):
    """获取天干的四化规则"""
    try:
        data = load_transformations()
        rules = data["transformation_rules"]
        if gan not in rules:
            raise HTTPException(status_code=404, detail="天干不存在")
        return rules[gan]
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="四化数据不存在")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
