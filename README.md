# Drivehack 4.0

Сайт для Drivehack 4.0

# Сборка и запуск

Для приложения требуется node.js, pnpm, PostreSQL.


1. git clone https://github.com/mgkeitgorillazzzvzv/drivehack.git && cd drivehack
2. Настройте .env файл на основе .env.examples
3. pnpm i
4. pnpm run build
5. pnpm run db:push

Для запуска сервера:

```bash
node build/index.js
```

