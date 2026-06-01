# AutoSyllabus — Техникалық тапсырма

## 1. Жоба

**AutoSyllabus – AI арқылы силлабус генераторы**

Білім беру ұйымдарына арналған веб-платформа. Пайдаланушы пән атауын, кредит санын, семестрді және сипаттаманы енгізеді — жүйе дайын академиялық силлабусты PDF/DOCX форматында шығарады.

## 2. Функционалдық талаптар

| ID | Функция | Статус |
|----|---------|--------|
| F-01 | Тіркелу/кіру (студент, оқытушы, әкімші) | ✓ JWT |
| F-02 | Силлабус генератор формасы | ✓ |
| F-03 | AI: objectives, outcomes, weekly topics, assessment, literature | ✓ OpenAI + fallback |
| F-04 | Шаблондар: NU, KZ ЖОО, ECTS, Custom | ✓ |
| F-05 | Экспорт PDF, DOCX, Print | ✓ |
| F-06 | Базаға сақтау | ✓ PostgreSQL |
| F-07 | Іздеу (пән, мамандық, оқытушы) | ✓ |
| F-08 | Admin: пайдаланушылар, шаблондар, статистика | ✓ |

## 3. Архитектура

```
React (Tailwind)  →  Django REST API  →  PostgreSQL
                            ↓
                      OpenAI API
                            ↓
                   PDF / DOCX Export
```

## 4. Деректер моделі

- **User**: username, email, role, specialty, university
- **Syllabus**: course_name, credits, semester, language, generated_content, user
- **Template**: name, template_type, content

## 5. Болашақ

- Moodle / Google Classroom интеграциясы
- AI чат-көмекші
- Академиялық күнтізбе
