# Настройка и запуск проекта в GitHub Codespaces через VSCodium (Windows)

Пошаговое руководство по решению проблем с авторизацией, конфигурации SSH под Windows (исправление ошибок путей и парсинга ключей) и инициализации локального окружения.

---

## 1. Предварительные требования и ресурсы

* **GitHub CLI (gh):** [Документация по установке](https://cli.github.com/)
* **Расширение VSCodium:** `jeanp413.open-remote-ssh` (Open Remote - SSH). [Репозиторий проекта](https://github.com/jeanp413/open-remote-ssh)
* **Документация Codespaces:** [GitHub Codespaces REST API](https://docs.github.com/rest/codespaces)

---

## 2. Шаг 1. Исправление проблем с SSH-ключами в Windows

Расширение `open-remote-ssh` падает с ошибкой `Unsupported key format`, если файл ключа пуст или отсутствует. На урезанных системах (например, tiny11) автоматическая генерация ключа через `gh` может блокироваться правами доступа.

1. Откройте **PowerShell** (от имени пользователя) и принудительно сгенерируйте валидный OpenSSH-ключ:
   ```powershell
   ssh-keygen -t ed25519 -N '""' -f "C:\Users\vavilov2212\.ssh\codespaces.auto" -q
   ```

   Если файл уже существовал, подтвердите перезапись (y).

## Шаг 2. Корректная настройка SSH Config под Windows
Стандартные конфигурации часто используют путь /dev/null, который ломает сохранение отпечатков хостов в Windows, заставляя плагин скачивать серверную часть codium-server заново при каждом подключении.

Откройте файл C:\Users\vavilov2212\.ssh\config.

Замените конфигурацию хоста на кроссплатформенную (использование системного устройства NUL вместо /dev/null и одинарных слэшей для путей):

```
Host cs.expert-space-waddle-rrq96vqpqx7cpvpg.master
        User codespace
        ProxyCommand "C:\Program Files\GitHub CLI\gh.exe" cs ssh -c expert-space-waddle-rrq96vqpqx7cpvpg --stdio
        UserKnownHostsFile NUL
        StrictHostKeyChecking no
        LogLevel quiet
        ControlMaster auto
```

## Шаг 3. Первое подключение и оптимизация VSCodium
1. Убедитесь, что контейнер запущен:

```powershell
gh cs start -c expert-space-waddle-rrq96vqpqx7cpvpg
```

2. В VSCodium нажмите Ctrl + Shift + P -> Open Remote-SSH: Connect to Host... -> выберите cs.expert-space-waddle-rrq96vqpqx7cpvpg.master.

3. Важная деталь: Первая инициализация скачивает архив vscodium-reh-linux-x64 (~82 МБ) внутрь контейнера. Это может занять до 5 минут. Не закрывайте окно, пока статус-бар в левом нижнем углу не изменится.

4. Чтобы предотвратить циклические зависания плагина при проверках, откройте Настройки (Ctrl + ,), найдите параметр Remote.SSH: Install Extensions On Host и снимите галочку.

### 💡 Решение проблемы с таймаутом (ошибка `Timeout._onTimeout` / Запрос Passphrase)

Если при подключении VSCodium зависает на этапе аутентификации и отваливается по таймауту, это значит, что ваш SSH-ключ `id_ed25519` защищен паролем (passphrase). Расширение пытается запустить процесс в фоне и не может отобразить интерактивное окно ввода пароля.

**Решение — добавить ключ в системный `ssh-agent` Windows:**

1. Откройте **PowerShell от имени Администратора** и включите службу агента (если она была выключена):
   ```powershell
   Set-Service ssh-agent -StartupType Automatic
   Start-Service ssh-agent
   ```
Откройте обычный PowerShell (под своим пользователем) и добавьте ваш ключ в память агента:
```powershell
ssh-add C:\Users\vavilov2212\.ssh\id_ed25519
```
Введите ваш пароль от ключа один раз. Windows запомнит его, и фоновые процессы gh смогут проходить авторизацию автоматически.


## Шаг 4. Открытие проекта и конфигурация переменных окружения

После успешного подключения терминал откроется в папке /home/codespace. Проект смонтирован в /workspaces.

1. Перейдите в File -> Open Folder... и введите путь: /workspaces/digital-products-shop.

2. Создайте локальный файл параметров из шаблона:

```bash
cp .env.example .env.local
```

3. Измените настройки подключения к БД в зависимости от выбранного типа запуска:

Вариант А: Запуск всего проекта в Docker Compose (Рекомендуемый)
Внутри Docker-сети localhost указывает на сам контейнер приложения. Для связи с базой данных укажите имя сервиса БД из docker-compose.dev.yml (например, db).

```ini
DB_NAME=digital-products-shop
DB_PASSWORD=postgres
DB_USER=postgres
DB_HOST=db
DB_PORT=5432
NEXTJS_URL=http://localhost:3000
KEYSTONE_URL=http://localhost:4000
PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK=true
```

Вариант Б: Ручной запуск базы и приложений процессами в терминале
Если база и Node.js работают в одном общем пространстве виртуальной машины, оставьте localhost.

```ini
DB_NAME=digital-products-shop
DB_PASSWORD=postgres
DB_USER=postgres
DB_HOST=localhost
DB_PORT=5432
NEXTJS_URL=http://localhost:3000
KEYSTONE_URL=http://localhost:4000
PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK=true
```

## Шаг 5. Работа с PostgreSQL внутри контейнера
Если выбран Вариант Б (без Docker для Node.js), выполните инициализацию и фоновый запуск СУБД:

1. Инициализация хранилища (без запроса пароля -W для удобства dev-среды):

```bash
initdb ./postgres -U postgres
```

2. Запуск PostgreSQL сервером в фоновом режиме с перенаправлением логов:

```bash
postgres -D ./postgres > ./postgres/server.log 2>&1 &
```

3. Проверка и накат миграций Prisma/Keystone:

```bash
npx dotenv-cli -e .env.local -- npx keystone prisma migrate dev
```

## Шаг 6. Контроль потребления ресурсов (Usage)
GitHub предоставляет бесплатные лимиты: 60 часов вычислений (compute) и 15 ГБ хранилища (storage) в месяц.

- Внутри VSCodium: Нажмите Ctrl + Shift + P -> Codespaces: Show Resource Usage для вывода графиков RAM/CPU реального времени.

- Через CLI (Локально): Просмотр биллинга личного аккаунта:

```powershell
gh api users/$(gh api user -q .login)/billing/codespaces
```

- Принудительная остановка для экономии лимитов (иначе контейнер уснет сам через 30 минут простоя):

```powershell
gh cs stop -c expert-space-waddle-rrq96vqpqx7cpvpg
```