# Romantic Rock Music

Авторский сайт для Сергея Романтика с загрузкой и прослушиванием треков.

## 🚀 Деплой на Vercel

### Шаг 1: Подготовка репозитория

1. **Загрузите код на GitHub**
   - Создайте новый репозиторий на GitHub
   - Загрузите туда этот проект

2. **Настройте базу данных на Vercel**
   ```bash
   # Установите Vercel CLI
   npm i -g vercel

   # Войдите в Vercel
   vercel login

   # Создайте Postgres базу
   vercel postgres create
   ```

3. **Обновите DATABASE_URL**
   - Vercel автоматически создаст переменную `POSTGRES_URL` в environment
   - Переменная будет доступна как `DATABASE_URL` через Vercel Postgres

### Шаг 2: Деплой через Vercel

#### Вариант А: Через GitHub (рекомендуется)
1. Перейдите на [vercel.com](https://vercel.com)
2. Нажмите "Add New Project"
3. Выберите ваш GitHub репозиторий
4. Vercel автоматически определит Next.js
5. Нажмите "Deploy"

#### Вариант Б: Через Vercel CLI
```bash
# В корне проекта
vercel

# Следуйте инструкциям
```

### Шаг 3: Настройка Environment Variables

В настройках проекта Vercel (Settings → Environment Variables) добавьте:

```
ADMIN_PASSWORD=SergeiRock2026
```

`DATABASE_URL` будет добавлен автоматически при создании Vercel Postgres.

## 📁 Структура проекта

```
romantic-rock-music/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── tracks/         # API для треков
│   │   └── page.tsx             # Главная страница
│   └── lib/
│       └── db.ts                # Prisma клиент
├── public/
│   └── uploads/
│       └── tracks/              # Загруженные треки
├── prisma/
│   └── schema.prisma            # База данных
└── next.config.ts
```

## 🎵 Использование

### Админ панель
1. Нажмите кнопку "Админ"
2. Введите пароль: `SergeiRock2026`
3. Загружайте треки через форму

### Слушатель
1. Нажмите кнопку "Слушатель"
2. Выберите трек из списка
3. Наслаждайтесь музыкой!

## 🔧 Локальная разработка

```bash
# Установка зависимостей
bun install

# Запуск миграций базы данных
bun run db:push

# Запуск dev сервера
bun run dev
```

## ⚠️ Важное замечание о файлах

На Vercel файловая структура не сохраняется между деплоями.
Загруженные треки в `public/uploads/tracks/` будут удалены после следующего деплоя.

### Решения:
1. **Использовать облачное хранилище** (Vercel Blob, AWS S3, Cloudflare R2)
2. **Не деплоить часто** - треки останутся до следующего деплоя
3. **Использовать внешний сервис** для хранения файлов

## 🎨 Технологии

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS 4
- shadcn/ui
- Prisma ORM
- SQLite (локально) / PostgreSQL (production)
- Vercel (хостинг)

## 📝 Лицензия

© 2026 Romantic Rock Music — Sergei Romantic