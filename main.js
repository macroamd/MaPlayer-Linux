const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 900,
    minWidth: 380,
    minHeight: 640,
    backgroundColor: '#000000',
    icon: path.join(__dirname, 'app', 'icons', 'icon-512.png'),
    title: 'MaPlayer',
    autoHideMenuBar: true,
    // Sin marco del sistema (sin barra de título nativa, sin bordes): los
    // botones de minimizar/maximizar/cerrar los dibuja la propia interfaz
    // de MaPlayer y se comunican con esta ventana a través de preload.js.
    frame: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      // El reproductor no necesita Node.js dentro de la página; se mantiene
      // aislado por seguridad, igual que cualquier web normal.
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));

  // Se abre ya maximizada (aprovechando el ancho de ventana responsive que
  // tiene la interfaz), en vez del tamaño pequeño por defecto que obligaba a
  // maximizar a mano cada vez. "show: false" + mostrar tras maximizar evita
  // el parpadeo de ver primero la ventana pequeña y luego el salto de tamaño.
  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize();
    mainWindow.show();
  });

  // Avisamos a la página cuando cambia el estado maximizado/restaurado, para
  // que el icono del botón (maximizar ⇄ restaurar) se actualice solo.
  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window-maximized-changed', true);
  });
  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window-maximized-changed', false);
  });

  // Los enlaces externos (si los hubiera) se abren en el navegador del
  // sistema en vez de dentro de la propia ventana de la app.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Cuando la página pide pantalla completa (el botón/doble clic del vídeo
  // en canales tipo IPTV de las listas M3U), hacemos que la propia ventana
  // del sistema pase a pantalla completa de verdad, no solo el contenido
  // dentro de la ventana.
  mainWindow.webContents.on('enter-html-full-screen', () => {
    mainWindow.setFullScreen(true);
  });
  mainWindow.webContents.on('leave-html-full-screen', () => {
    mainWindow.setFullScreen(false);
  });

  Menu.setApplicationMenu(null);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Acciones que llegan desde los botones dibujados en la propia interfaz
// (a través de preload.js), ya que al quitar el marco nativo no hay ningún
// botón del sistema operativo que haga esto por nosotros.
ipcMain.on('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});
ipcMain.on('window-toggle-maximize', () => {
  if (!mainWindow) return;
  if (mainWindow.isMaximized()) mainWindow.unmaximize();
  else mainWindow.maximize();
});
ipcMain.on('window-close', () => {
  if (mainWindow) mainWindow.close();
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
