# NexusAI - Guia de publicacion en stores

## Requisitos previos

- Node.js 18+
- Android Studio (para Google Play)
- Xcode 15+ en macOS (para App Store)
- Cuenta de Google Play Console ($25 unica vez)
- Cuenta de Apple Developer ($99/ano)

---

## Google Play Store (Android)

### 1. Generar keystore de firma

```bash
# Crear keystore (solo la primera vez)
keytool -genkeypair -v -storetype JKS -keyalg RSA -keysize 2048 \
  -validity 10000 -alias nexusai \
  -keystore android/app/nexusai-release.jks
```

Guarda la contrasena en un lugar seguro. NUNCA pierdas el keystore.

### 2. Configurar firma

Copia `android/keystore.properties.example` a `android/keystore.properties` y rellena:

```properties
storeFile=app/nexusai-release.jks
storePassword=TU_PASSWORD
keyAlias=nexusai
keyPassword=TU_PASSWORD
```

### 3. Compilar AAB (Android App Bundle)

```bash
# Build web + sync con Android
npm run build:android

# Abrir en Android Studio
npm run android
```

En Android Studio:
1. Menu > Build > Generate Signed Bundle / APK
2. Selecciona "Android App Bundle"
3. Selecciona el keystore configurado
4. Build variant: release
5. El AAB se genera en `android/app/build/outputs/bundle/release/`

### 4. Subir a Google Play Console

1. Ve a https://play.google.com/console
2. Crea una nueva aplicacion
3. Rellena la ficha de la store (usa `store/google-play.md` como referencia)
4. Sube la politica de privacidad (alojala en una web, usa `store/privacy-policy.html`)
5. Ve a "Produccion" > "Crear nueva version"
6. Sube el fichero `.aab`
7. Completa la revision de contenido
8. Envia a revision

### 5. Screenshots necesarios

Google Play requiere al menos:
- 2 screenshots de telefono (min 320px, max 3840px)
- Icono de alta resolucion: 512x512px (ya generado en `public/icons/icon-512x512.png`)
- Feature graphic: 1024x500px (crear en Figma/Canva)

---

## Apple App Store (iOS)

### 1. Preparar el proyecto

```bash
# Build web + sync con iOS
npm run build:ios

# Abrir en Xcode (requiere macOS)
npm run ios
```

### 2. Configurar en Xcode

1. Abre `ios/App/App.xcworkspace` en Xcode
2. Selecciona el target "App"
3. En "Signing & Capabilities":
   - Selecciona tu Team (cuenta Apple Developer)
   - Bundle Identifier: `com.nexusai.app`
   - Signing: Automatic
4. Los iconos ya estan en `ios/App/App/Assets.xcassets/AppIcon.appiconset/`

### 3. Compilar y subir

En Xcode:
1. Selecciona "Any iOS Device" como destino
2. Menu > Product > Archive
3. En el Organizer, pulsa "Distribute App"
4. Selecciona "App Store Connect"
5. Sigue el asistente

### 4. Subir a App Store Connect

1. Ve a https://appstoreconnect.apple.com
2. Crea una nueva app
3. Rellena la informacion (usa `store/app-store.md` como referencia)
4. Anade la politica de privacidad
5. Selecciona el build subido desde Xcode
6. Envia a revision

### 5. Screenshots necesarios

App Store requiere screenshots para cada tamano de dispositivo:
- iPhone 6.7" (1290x2796) - obligatorio
- iPhone 6.5" (1284x2778) - obligatorio
- iPad Pro 12.9" (2048x2732) - si soportas iPad

Tip: Usa el simulador de Xcode para capturas perfectas.

---

## Checklist pre-publicacion

### Ambas stores
- [ ] Politica de privacidad alojada en una URL publica
- [ ] Email de contacto/soporte configurado
- [ ] Icono de app generado en todos los tamanos
- [ ] Screenshots capturados (telefono y tablet)
- [ ] Descripcion y metadatos rellenados
- [ ] App probada en dispositivo real

### Google Play
- [ ] Keystore creado y guardado de forma segura
- [ ] keystore.properties configurado
- [ ] AAB generado con firma release
- [ ] Cuestionario de clasificacion de contenido completado
- [ ] Declaracion de permisos explicada

### App Store
- [ ] Cuenta Apple Developer activa
- [ ] Certificado de distribucion configurado
- [ ] Provisioning profile creado
- [ ] Build subido via Xcode
- [ ] Clasificacion de edad seleccionada
- [ ] Preguntas de privacidad respondidas en App Store Connect

---

## Comandos rapidos

```bash
# Desarrollo
npm run dev                # Servidor de desarrollo

# Build
npm run build              # Build web (PWA)
npm run build:android      # Build web + sync Android
npm run build:ios          # Build web + sync iOS

# Abrir IDEs nativos
npm run android            # Abrir Android Studio
npm run ios                # Abrir Xcode

# Ejecutar en dispositivo/emulador
npm run android:run        # Ejecutar en Android
npm run ios:run            # Ejecutar en iOS

# Generar iconos
npm run icons              # Regenerar todos los iconos (PWA + iOS + Android)
```

---

## Actualizaciones

Para publicar una actualizacion:

1. Incrementa la version en `package.json`:
   ```json
   "version": "1.1.0"
   ```

2. Incrementa versionCode y versionName en `android/app/build.gradle`:
   ```gradle
   versionCode 2
   versionName "1.1"
   ```

3. Actualiza la version en `ios/App/App.xcodeproj` desde Xcode.

4. Repite el proceso de build y subida para cada store.
