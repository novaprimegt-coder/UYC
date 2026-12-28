# UYC · Directorio empresarial

[Entrar en UYC](https://novaprimegt-coder.github.io/UYC/)

El directorio público reúne NovaVision GT, TaskFlow, CruLox, NovaPrime GT, ZORYVO y Agronex GT. Se administran de manera independiente bajo la dirección general de Jóse Manuel Cruz López. Agronex GT tiene pendiente definir su actividad. La clasificación describe la organización de las marcas y proyectos.

## Editar una ficha

En **Nueva empresa** o **Editar información → Datos generales**, selecciona **Empresa independiente** o **Sociedad anónima (proyecto)**. Esta elección organiza la ficha dentro de UYC. No realiza trámites ni acredita constitución mercantil.

Puedes gestionar los datos institucionales, la identidad visual, redes, contacto, aplicaciones, repositorios, agenda y campos propios. Los registros eliminados pasan a la papelera. Las imágenes originales de la publicación se mantienen en el repositorio.

## Guardar y recuperar cambios en GitHub

1. Abre el botón de nube en la barra superior o **GitHub** en el menú de UYC.
2. Desde **Crear token en GitHub**, elige un token de acceso personal específico para el repositorio `novaprimegt-coder/UYC`. Selecciona únicamente UYC y concede **Contents → Read and write**. Elige un vencimiento adecuado y guarda el token en tu gestor de contraseñas.
3. Introduce el token únicamente en la página oficial de UYC. Elige una frase de cifrado larga y única de al menos 16 caracteres. Consérvala en un lugar seguro. Para abrir la copia en otro dispositivo necesitas esa misma frase y acceso autorizado al repositorio.
4. Pulsa **Conectar y sincronizar**. Comprueba que aparezca **Sincronizado** antes de salir. Durante la sesión UYC envía automáticamente los cambios guardados y consulta las nuevas versiones al volver a la página y periódicamente mientras está visible.

El acceso y la clave de cifrado se mantienen en memoria. Tras cerrar o recargar la página, vuelve a conectar para continuar. Sin conexión se conserva la copia de trabajo en el navegador. Si los dos dispositivos cambiaron desde la última sincronización, descarga una copia local y elige qué versión completa mantener. La sincronización no mezcla fichas automáticamente.

## Datos públicos y privados

- La rama `main` sirve la página mediante GitHub Pages. El contenido de `data/records.js` y los originales de `assets/` son públicos. El editor no reemplaza esta publicación pública con el contenido de una sesión privada.
- En la rama `uyc-datos`, la primera conexión crea `directorio.uyc` con registros, orden, papelera, agenda y preferencias. Las imágenes agregadas se guardan como objetos cifrados individuales de hasta 50 MB por imagen. UYC solo vuelve a enviar imágenes nuevas o modificadas.
- El cifrado se realiza antes de la subida mediante Web Crypto, PBKDF2-SHA-256 y AES-GCM. Perder la frase puede impedir recuperar la copia. La rama es pública y Git conserva las versiones históricas, los tamaños de los archivos y los metadatos de los commits.
- Las contraseñas de correo y redes siguen en la caja fuerte local, cifradas por empresa. No se incluyen en las copias ni en la sincronización. Nunca escribas contraseñas, tokens o códigos de recuperación en campos de la ficha o archivos del repositorio.
- En **Copias de seguridad** puedes descargar y restaurar un archivo JSON sin cifrar. Consérvalo en un lugar privado. La restauración sustituye el directorio de trabajo y, si hay una sesión conectada, sincroniza ese cambio.

## Mantenimiento

La aplicación funciona sin compilación. El repositorio del directorio es exclusivamente `novaprimegt-coder/UYC`. El archivo `js/store.js` gestiona almacenamiento, migración y validación. `js/github.js` gestiona el cifrado, los objetos Git, el control de versiones y los fallos de red. Los cambios se aplican a `uyc-datos` mediante avances de rama sin forzar. No se deben incluir permisos o credenciales en el código.

Para verificar una actualización, prueba la creación y edición de empresas, las dos estructuras, la conservación de los registros anteriores, la agenda, las imágenes, las copias, la separación de la caja fuerte, los conflictos entre dispositivos y el diseño móvil y de escritorio.
