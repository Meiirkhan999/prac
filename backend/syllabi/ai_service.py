"""OpenAI-powered syllabus generation with template fallback."""
import json
import time
from django.conf import settings


def _build_prompt(data: dict, template_name: str) -> str:
    lang_map = {"kk": "Қазақша", "ru": "Орысша", "en": "English"}
    return f"""Сен академиялық силлабус жасайтын AI көмекшісісің.
Шаблон стилі: {template_name}
Тіл: {lang_map.get(data.get('language', 'kk'), 'Қазақша')}

Пән: {data['course_name']}
Мамандық: {data.get('specialty', '')}
Курс: {data.get('course_year', 1)}
Кредит: {data.get('credits', 3)}
Семестр: {data.get('semester', '')}
Сипаттама: {data.get('description', '')}

JSON форматында жауап бер (тек JSON, басқа мәтін жоқ):
{{
  "course_objectives": ["..."],
  "learning_outcomes": ["..."],
  "weekly_topics": [
    {{"week": 1, "title": "...", "topics": ["..."], "hours": 2}}
  ],
  "assessment_system": {{
    "midterm": 30, "final": 40, "assignments": 20, "participation": 10,
    "criteria": ["..."]
  }},
  "assignments": ["..."],
  "literature": ["..."],
  "academic_policy": "..."
}}
15 аптаға дейін weekly_topics жаса. Барлық мәтін таңдалған тілде болсын."""


def _mock_generate(data: dict, template_name: str) -> dict:
    """Deterministic fallback when OpenAI key is absent."""
    course = data["course_name"]
    weeks = data.get("credits", 3) * 5
    weeks = min(max(weeks, 12), 15)
    lang = data.get("language", "kk")

    if lang == "en":
        objectives = [
            f"Understand fundamental concepts of {course}",
            f"Apply {course} methods to practical problems",
            "Develop critical thinking and research skills",
        ]
        outcomes = [
            "Analyze domain-specific problems systematically",
            "Design solutions using modern methodologies",
            "Present results in academic format",
        ]
        week_label = "Week"
    elif lang == "ru":
        objectives = [
            f"Изучить основы дисциплины «{course}»",
            f"Применять методы {course} на практике",
            "Развивать исследовательские навыки",
        ]
        outcomes = [
            "Анализировать профессиональные задачи",
            "Разрабатывать решения с использованием современных методов",
            "Представлять результаты в академическом формате",
        ]
        week_label = "Неделя"
    else:
        objectives = [
            f"«{course}» пәніның негізгі ұғымдарын меңгеру",
            f"{course} әдістерін практикалық мәселелерде қолдану",
            "Зерттеу және сыни ойлау дағдыларын дамыту",
        ]
        outcomes = [
            "Кәсіби мәселелерді жүйелі талдау",
            "Заманауи әдістермен шешімдер әзірлеу",
            "Нәтижелерді академиялық форматта ұсыну",
        ]
        week_label = "Апта"

    weekly = []
    for i in range(1, weeks + 1):
        weekly.append({
            "week": i,
            "title": f"{week_label} {i}: {course} — модуль {i}",
            "topics": [
                f"{course} — теориялық негіздер ({i})",
                "Практикалық тапсырма",
                "Талқылау / семинар",
            ],
            "hours": 4,
        })

    return {
        "course_objectives": objectives,
        "learning_outcomes": outcomes,
        "weekly_topics": weekly,
        "assessment_system": {
            "midterm": 30,
            "final": 40,
            "assignments": 20,
            "participation": 10,
            "criteria": [
                "Midterm exam / Аралық емтихан",
                "Final exam / Қорытынды емтихан",
                "Assignments / Тапсырмалар",
                "Class participation / Сабаққа қатысу",
            ],
        },
        "assignments": [
            "Оқулық бойынша эссе",
            "Топтық зерттеу жобасы",
            "Практикалық есептер жинағы",
        ],
        "literature": [
            f"Оқулық: {course} — негіздері",
            "Ұсынылатын онлайн ресурстар (MOOC, академиялық базалар)",
            f"Template: {template_name}",
        ],
        "academic_policy": (
            "Плагиатқа тыйым салынады. Кешіккен тапсырмалар 10% шегеріммен бағаланады. "
            "Сабаққа қатысу міндетті. Академиялық адалдық кодексі сақталуы тиіс."
        ),
        "_meta": {"source": "template_fallback", "template": template_name},
    }


def generate_syllabus_content(data: dict, template_name: str = "Қазақстан ЖОО") -> tuple[dict, float]:
    start = time.time()

    if settings.OPENAI_API_KEY:
        try:
            from openai import OpenAI

            client = OpenAI(api_key=settings.OPENAI_API_KEY)
            response = client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": "You are an academic syllabus expert. Respond only with valid JSON."},
                    {"role": "user", "content": _build_prompt(data, template_name)},
                ],
                temperature=0.7,
                response_format={"type": "json_object"},
            )
            content = json.loads(response.choices[0].message.content)
            content["_meta"] = {"source": "openai", "model": settings.OPENAI_MODEL, "template": template_name}
            elapsed = time.time() - start
            return content, elapsed
        except Exception as exc:
            content = _mock_generate(data, template_name)
            content["_meta"] = {"source": "fallback_after_error", "error": str(exc)}
            return content, time.time() - start

    content = _mock_generate(data, template_name)
    return content, time.time() - start
