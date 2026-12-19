package cl.zulguin.newenaraucania;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.net.Uri;

import androidx.activity.result.ActivityResult;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import java.util.concurrent.atomic.AtomicBoolean;

/** Writes one portable Newen save to a document explicitly chosen by the player. */
@CapacitorPlugin(name = "NewenPortableSave")
public final class NewenPortableSavePlugin extends Plugin {
    private static final int MAX_BYTES = 512 * 1024;
    private static final String FORMAT = "newen-classic-378-export-v1";
    private final AtomicBoolean choosing = new AtomicBoolean(false);

    @PluginMethod
    public void save(PluginCall call) {
        final Payload p;
        try {
            p = check(call.getString("json"));
        } catch (JSONException e) {
            call.reject("La copia de Newen no tiene un formato válido o es demasiado grande.", "INVALID_BACKUP");
            return;
        }

        if (!choosing.compareAndSet(false, true)) {
            call.reject("Ya hay un selector de archivo abierto.", "BUSY");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        // Derived from the validated canonical hero; no caller-supplied path or URI.
        intent.putExtra(Intent.EXTRA_TITLE, "Newen-378-" + p.hero + ".json");
        intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        try {
            startActivityForResult(call, intent, "documentResult");
        } catch (RuntimeException e) {
            choosing.set(false);
            call.reject("No se pudo abrir el selector de archivos de Android.", "NO_DOCUMENT_PICKER");
        }
    }

    @ActivityCallback
    private void documentResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            choosing.set(false);
            return;
        }
        if (result.getResultCode() != Activity.RESULT_OK) {
            choosing.set(false);
            JSObject reply = new JSObject();
            reply.put("saved", false);
            reply.put("cancelled", true);
            call.resolve(reply);
            return;
        }
        final Intent data = result.getData();
        final Uri uri = data == null ? null : data.getData();
        if (uri == null || !ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())) {
            choosing.set(false);
            call.reject("Android no entregó un documento válido.", "INVALID_DOCUMENT");
            return;
        }
        final Payload p;
        try {
            p = check(call.getString("json"));
        } catch (JSONException e) {
            choosing.set(false);
            call.reject("La copia de Newen no tiene un formato válido.", "INVALID_BACKUP");
            return;
        }
        final ContentResolver resolver = getContext().getContentResolver();
        new Thread(() -> {
            try {
                // The grant belongs to this chooser result. No persistent grant,
                // paths, storage permissions, remote endpoint, or directory enumeration.
                try (OutputStream out = resolver.openOutputStream(uri, "wt")) {
                    if (out == null) throw new IllegalStateException("No document stream");
                    out.write(p.bytes);
                    out.flush();
                }
                JSObject reply = new JSObject();
                reply.put("saved", true);
                call.resolve(reply);
            } catch (Exception e) {
                // Avoid surfacing the provider path, content, or details in logs.
                call.reject("No se pudo escribir la copia en el documento elegido.", "WRITE_FAILED");
            } finally {
                choosing.set(false);
            }
        }, "newen-backup-write").start();
    }

    private static final class Payload {
        final String hero;
        final byte[] bytes;
        Payload(String hero, byte[] bytes) { this.hero = hero; this.bytes = bytes; }
    }

    // This is a shape/size check, never an authenticity claim about account progression.
    static Payload check(String json) throws JSONException {
        if (json == null || json.length() > MAX_BYTES) throw invalid();
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > MAX_BYTES) throw invalid();
        // Limit nesting up front: Android JSONObject parses the full object recursively.
        int depth = 0;
        boolean quoted = false;
        boolean escaped = false;
        for (int i = 0; i < json.length(); ++i) {
            char c = json.charAt(i);
            if (quoted) {
                if (escaped) escaped = false;
                else if (c == '\\') escaped = true;
                else if (c == '"') quoted = false;
            } else if (c == '"') {
                quoted = true;
            } else if (c == '[' || c == '{') {
                if (++depth > 6) throw invalid();
            } else if (c == ']' || c == '}') {
                if (--depth < 0) throw invalid();
            }
        }
        if (depth != 0 || quoted) throw invalid();
        JSONTokener scanner = new JSONTokener(json);
        Object value = scanner.nextValue();
        if (!(value instanceof JSONObject) || scanner.nextClean() != 0) throw invalid();
        JSONObject root = (JSONObject) value;
        exactKeys(root, "format", "source_version", "entries");
        if (!FORMAT.equals(root.opt("format")) || !"317.18.378".equals(root.opt("source_version"))) throw invalid();
        JSONArray entries = root.getJSONArray("entries");
        if (entries.length() != 1) throw invalid();
        JSONObject entry = entries.getJSONObject(0);
        exactKeys(entry, "hero", "level", "xp_in_level", "nickname", "coins", "tonics", "items", "titles", "equipped_skin", "equipped_title");
        String hero = text(entry, "hero", 24, false);
        if (!hero.matches("(?:m|n|c|b|s|k|italian|dutch|french|english|spanish)_[hf]")) throw invalid();
        long level = number(entry, "level", 100);
        if (level < 1) throw invalid();
        number(entry, "xp_in_level", level == 100 ? 0 : 99 + 10 * (level - 1));
        text(entry, "nickname", 50, true);
        number(entry, "coins", 9007199254740991L);
        number(entry, "tonics", 9007199254740991L);
        JSONArray items = entry.getJSONArray("items");
        if (items.length() > 850) throw invalid();
        for (int i = 0; i < items.length(); ++i) {
            JSONObject item = items.getJSONObject(i);
            exactKeys(item, "id", "label", "kind");
            text(item, "id", 150, false);
            text(item, "label", 150, false);
            text(item, "kind", 36, false);
        }
        JSONArray titles = entry.getJSONArray("titles");
        if (titles.length() > 250) throw invalid();
        String equipped = entry.has("equipped_title") ? text(entry, "equipped_title", 90, false) : null;
        boolean equippedFound = equipped == null;
        for (int i = 0; i < titles.length(); ++i) {
            String title = textValue(titles.get(i), 90, false);
            if (title.equals(equipped)) equippedFound = true;
        }
        if (!equippedFound) throw invalid();
        if (entry.has("equipped_skin")
                && !text(entry, "equipped_skin", 20, false).matches("ancestral|gear|base|pirate")) throw invalid();
        return new Payload(hero, bytes);
    }

    private static long number(JSONObject o, String key, long max) throws JSONException {
        Object value = o.get(key);
        if (!(value instanceof Number)) throw invalid();
        double n = ((Number) value).doubleValue();
        if (Double.isNaN(n) || Double.isInfinite(n) || n != Math.floor(n) || n < 0 || n > max) throw invalid();
        return (long) n;
    }

    private static String text(JSONObject o, String key, int max, boolean empty) throws JSONException {
        return textValue(o.get(key), max, empty);
    }

    private static String textValue(Object value, int max, boolean empty) throws JSONException {
        if (!(value instanceof String)) throw invalid();
        String s = (String) value;
        if ((!empty && s.trim().isEmpty()) || s.length() > max) throw invalid();
        for (int i = 0; i < s.length(); ++i) {
            if (s.charAt(i) < 0x20 || s.charAt(i) == 0x7f) throw invalid();
        }
        return s;
    }

    private static void exactKeys(JSONObject o, String... allowed) throws JSONException {
        Iterator<String> keys = o.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            boolean accepted = false;
            for (String k : allowed) if (k.equals(key)) accepted = true;
            if (!accepted) throw invalid();
        }
    }

    private static JSONException invalid() {
        return new JSONException("Invalid portable save");
    }
}
