// BRECHA · versión de prueba: sirve la web y el Modo Golpe en este ordenador
// y los abre en el navegador. No necesita instalar nada.
package main

import (
	"embed"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path"
	"runtime"
	"strings"
	"time"
)

//go:embed site
var files embed.FS

func openBrowser(url string) {
	var cmd *exec.Cmd
	switch runtime.GOOS {
	case "windows":
		cmd = exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	case "darwin":
		cmd = exec.Command("open", url)
	default:
		cmd = exec.Command("xdg-open", url)
	}
	_ = cmd.Start()
}

func main() {
	site, _ := fs.Sub(files, "site")
	mux := http.NewServeMux()
	types := map[string]string{".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8"}
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		name := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		if name == "" {
			name = "inicio.html"
		}
		data, err := fs.ReadFile(site, name)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		if t, ok := types[path.Ext(name)]; ok {
			w.Header().Set("Content-Type", t)
		}
		w.Header().Set("Cache-Control", "no-store")
		w.Write(data)
	})
	// puerto fijo para que el progreso (guardado en el navegador) se conserve entre partidas
	ln, err := net.Listen("tcp", "127.0.0.1:47321")
	if err != nil {
		ln, err = net.Listen("tcp", "127.0.0.1:0")
		if err != nil {
			fmt.Println("No se pudo arrancar BRECHA:", err)
			time.Sleep(8 * time.Second)
			os.Exit(1)
		}
	}
	url := fmt.Sprintf("http://%s/", ln.Addr().String())
	fmt.Println("==============================================")
	fmt.Println("  BRECHA · versión de prueba")
	fmt.Println("==============================================")
	fmt.Println("Se ha abierto en tu navegador:", url)
	fmt.Println("Si no se abre solo, copia esa dirección en el navegador.")
	fmt.Println("")
	fmt.Println("Deja esta ventana abierta mientras juegas.")
	fmt.Println("Para salir, cierra esta ventana.")
	go func() { time.Sleep(400 * time.Millisecond); openBrowser(url) }()
	if err := http.Serve(ln, mux); err != nil {
		fmt.Println("Error:", err)
		time.Sleep(8 * time.Second)
	}
}
