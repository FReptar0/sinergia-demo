# Deploy — Cotizador Sinergia

Despliegue en **AWS EC2** con **Docker** y **Cloudflare** para el dominio `demo-sinergia.tersoft.mx`.

---

## 1. EC2 — Crear instancia

1. Entra a la consola de AWS → EC2 → **Launch Instance**
2. Configuracion:

| Campo | Valor |
|-------|-------|
| **Name** | `demo-sinergia` |
| **AMI** | Amazon Linux 2023 (o Ubuntu 22.04) |
| **Instance type** | `t3.small` (2 vCPU, 2GB RAM — necesario para Chromium/PDF) |
| **Key pair** | Crea o selecciona una existente |
| **Security Group** | Abre puertos **22** (SSH), **80** (HTTP), **443** (HTTPS) |
| **Storage** | 20 GB gp3 (default suficiente) |

3. Click **Launch Instance** y espera a que este running.
4. Anota la **IP publica** (ej: `54.123.45.67`).

---

## 2. EC2 — Instalar Docker

Conectate por SSH:

```bash
ssh -i tu-key.pem ec2-user@54.123.45.67
```

Instala Docker (Amazon Linux 2023):

```bash
sudo yum update -y
sudo yum install -y docker git
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ec2-user
```

**Cierra y reconecta SSH** para que el grupo `docker` tome efecto:

```bash
exit
ssh -i tu-key.pem ec2-user@54.123.45.67
docker --version   # verificar que funciona sin sudo
```

Si usas **Ubuntu 22.04** en vez de Amazon Linux:

```bash
sudo apt-get update
sudo apt-get install -y docker.io git
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu
# reconectar SSH
```

---

## 3. EC2 — Desplegar la app

### Opcion A: Clonar desde GitHub (recomendado)

```bash
git clone https://github.com/TU_USUARIO/sinergia.git
cd sinergia
docker build -t cotizador-sinergia .
docker run -d \
  --name sinergia \
  --restart unless-stopped \
  -p 80:3001 \
  -v sinergia-data:/app/server/data \
  cotizador-sinergia
```

### Opcion B: Subir archivos directamente (sin GitHub)

Desde tu maquina local (en la raiz del proyecto):

```bash
# Comprimir el proyecto (sin node_modules ni .db)
tar --exclude='node_modules' --exclude='*.db' --exclude='*.db-wal' --exclude='*.db-shm' \
    --exclude='.git' --exclude='dist' --exclude='.DS_Store' \
    -czf sinergia.tar.gz .

# Subir al EC2
scp -i tu-key.pem sinergia.tar.gz ec2-user@54.123.45.67:~/

# En el EC2:
ssh -i tu-key.pem ec2-user@54.123.45.67
mkdir -p sinergia && cd sinergia
tar -xzf ~/sinergia.tar.gz
docker build -t cotizador-sinergia .
docker run -d \
  --name sinergia \
  --restart unless-stopped \
  -p 80:3001 \
  -v sinergia-data:/app/server/data \
  cotizador-sinergia
```

### Verificar

```bash
# Ver logs
docker logs sinergia

# Debe mostrar:
#   Seeding database...
#   Done! Database seeded successfully.
#   Sinergia API running on http://localhost:3001

# Probar
curl http://localhost/api/health
# {"status":"ok","timestamp":"..."}
```

---

## 4. Cloudflare — Configurar dominio

1. Entra a [dash.cloudflare.com](https://dash.cloudflare.com) → selecciona **tersoft.mx**
2. Ve a **DNS > Records**
3. Agrega un registro:

| Type | Name | Content | Proxy | TTL |
|------|------|---------|-------|-----|
| **A** | `demo-sinergia` | `54.123.45.67` (tu IP publica de EC2) | **Proxied** (nube naranja) | Auto |

4. Ve a **SSL/TLS > Overview** → asegurate de que el modo sea **Flexible** o **Full**:
   - **Flexible**: Cloudflare maneja HTTPS, se conecta a tu EC2 por HTTP (puerto 80). **Mas simple, suficiente para la demo.**
   - **Full**: Requiere certificado SSL en el EC2 (mas seguro pero mas setup).

5. Espera 1-2 minutos para propagacion DNS.

6. Abre: **https://demo-sinergia.tersoft.mx** — deberia cargar la app con HTTPS gracias a Cloudflare.

---

## 5. Comandos utiles

```bash
# Ver estado del contenedor
docker ps

# Ver logs en tiempo real
docker logs -f sinergia

# Reiniciar (ej: despues de actualizar codigo)
docker stop sinergia && docker rm sinergia
docker build -t cotizador-sinergia .
docker run -d \
  --name sinergia \
  --restart unless-stopped \
  -p 80:3001 \
  -v sinergia-data:/app/server/data \
  cotizador-sinergia

# Re-seed (borrar datos y recrear)
docker exec sinergia sh -c "cd server && rm -f data/sinergia.db && node src/db/seed.js"
docker restart sinergia

# Shell dentro del contenedor
docker exec -it sinergia sh
```

---

## 6. Actualizar la app

```bash
cd sinergia
git pull                           # o subir archivos nuevos
docker build -t cotizador-sinergia .
docker stop sinergia && docker rm sinergia
docker run -d \
  --name sinergia \
  --restart unless-stopped \
  -p 80:3001 \
  -v sinergia-data:/app/server/data \
  cotizador-sinergia
```

> La base de datos persiste en el volumen `sinergia-data` entre rebuilds. Solo se pierde si borras el volumen explicitamente.

---

## Notas

- **t3.small vs t3.micro**: Chromium (para PDF) necesita ~200MB de RAM. Con t3.micro (1GB) puede funcionar pero queda justo. t3.small (2GB) es mas seguro.
- **Costo estimado**: t3.small en us-east-1 = ~$15/mes. Para la demo puedes usar una instancia spot (~$5/mes) o apagarla cuando no la uses.
- **SQLite**: Los datos viven en el volumen Docker `sinergia-data`. Si reinicias el contenedor, los datos persisten. Si haces `docker volume rm sinergia-data`, se pierden.
- **Cloudflare Proxy**: Al activar el proxy (nube naranja), la IP real del EC2 queda oculta y Cloudflare provee SSL + CDN + DDoS protection gratis.
- **Puppeteer**: El Dockerfile instala Chromium del sistema. No descarga el bundled de Puppeteer (~300MB menos en la imagen).
