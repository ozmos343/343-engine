#!/usr/bin/env python3
"""
start-hyprland-wallpaper.py — Runs Ozmos-343 Infinity Glitch Engine as a native
Wayland layer-shell background in Hyprland using WebKit2GTK and gtk-layer-shell.
"""
import os
import sys
import signal
import threading
import http.server
import socketserver

import gi
gi.require_version("Gtk", "3.0")
gi.require_version("GtkLayerShell", "0.1")
gi.require_version("WebKit2", "4.1")
from gi.repository import Gtk, GtkLayerShell, WebKit2, Gdk

PORT = 3434
DIR = os.path.dirname(os.path.abspath(__file__))

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIR, **kwargs)

    def log_message(self, format, *args):
        pass  # suppress request log spam

class ThreadedTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True

def start_server_sync():
    try:
        httpd = ThreadedTCPServer(("0.0.0.0", PORT), QuietHandler)
        t = threading.Thread(target=httpd.serve_forever, daemon=True)
        t.start()
        print(f"[Wallpaper Engine] HTTP server listening on 0.0.0.0:{PORT}", file=sys.stderr)
    except OSError as e:
        print(f"[Wallpaper Engine] Port {PORT} already active/bound: {e}", file=sys.stderr)

def main():
    start_server_sync()

    win = Gtk.Window()
    GtkLayerShell.init_for_window(win)
    # Use BOTTOM layer so it sits above static wallpaper fallback but below all windows
    GtkLayerShell.set_layer(win, GtkLayerShell.Layer.BOTTOM)

    # Anchor to all 4 edges to span the full screen
    for edge in (GtkLayerShell.Edge.TOP, GtkLayerShell.Edge.BOTTOM, GtkLayerShell.Edge.LEFT, GtkLayerShell.Edge.RIGHT):
        GtkLayerShell.set_anchor(win, edge, True)

    GtkLayerShell.set_exclusive_zone(win, -1)
    # ON_DEMAND keyboard mode allows wallpaper to receive key commands (H, V, etc.)
    # when focused/clicked, while yielding keyboard focus back to windows on switch.
    GtkLayerShell.set_keyboard_mode(win, GtkLayerShell.KeyboardMode.ON_DEMAND)

    # Apply solid black background to GTK window
    css_provider = Gtk.CssProvider()
    css_provider.load_from_data(b"window, webview { background-color: #000000; }")
    Gtk.StyleContext.add_provider_for_screen(
        Gdk.Screen.get_default(),
        css_provider,
        Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION
    )

    # Configure WebKit with hardware acceleration and media stream permissions
    settings = WebKit2.Settings()
    settings.set_enable_webgl(True)
    settings.set_enable_accelerated_2d_canvas(True)
    settings.set_enable_smooth_scrolling(False)
    settings.set_enable_media_stream(True)
    settings.set_enable_webaudio(True)
    settings.set_media_playback_requires_user_gesture(False)
    settings.set_enable_developer_extras(True)
    if hasattr(settings, "set_enable_write_console_messages_to_stdout"):
        settings.set_enable_write_console_messages_to_stdout(True)

    webview = WebKit2.WebView.new_with_settings(settings)
    rgba = Gdk.RGBA()
    rgba.parse("#000000")
    webview.set_background_color(rgba)

    # Crucial: expand widget to fill the entire 1920x1080 layer-shell window
    webview.set_hexpand(True)
    webview.set_vexpand(True)

    # Auto-allow microphone access requests from webview
    def on_permission_request(wv, req):
        if hasattr(req, "allow"):
            req.allow()
            return True
        return False
    webview.connect("permission-request", on_permission_request)

    def on_load_failed(wv, load_event, failing_uri, error):
        print(f"[Wallpaper Engine] Load failed for {failing_uri}: {error.message}", file=sys.stderr)
        return False
    webview.connect("load-failed", on_load_failed)

    win.add(webview)

    # Load with full studio controls visible and autovj enabled
    webview.load_uri(f"http://localhost:{PORT}/index.html?autovj=1")

    win.connect("destroy", Gtk.main_quit)
    signal.signal(signal.SIGINT, lambda *_: Gtk.main_quit())
    signal.signal(signal.SIGTERM, lambda *_: Gtk.main_quit())

    win.show_all()
    Gtk.main()

if __name__ == "__main__":
    main()
