package cl.pintoycuento.juegos;
import android.app.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.speech.tts.TextToSpeech;
import android.content.Intent;
import android.net.Uri;
import java.util.Locale;
public class MainActivity extends Activity {
 WebView web; TextToSpeech tts; boolean ready;
 static final String BASE="https://appassets.androidplatform.net/";
 static final String LIB="https://zulguin.github.io/newenaraucania/pinto-y-cuento/";
 public class Voice{
  @JavascriptInterface public void say(String t){runOnUiThread(()->{
   if(ready)tts.speak(t,TextToSpeech.QUEUE_FLUSH,null,"voz");
   else android.widget.Toast.makeText(MainActivity.this,"Revisa la voz en español del celular.",0).show();
  });}
  @JavascriptInterface public void stop(){runOnUiThread(()->{if(tts!=null)tts.stop();});}
 }
 public void onCreate(Bundle state){
  super.onCreate(state);
  tts=new TextToSpeech(this,status->{if(status==0&&tts!=null){ready=tts.setLanguage(new Locale("es","CL"))>=0;tts.setSpeechRate(.85f);}});
  web=new WebView(this);setContentView(web);
  web.setOnApplyWindowInsetsListener((v,w)->{v.setPadding(w.getSystemWindowInsetLeft(),w.getSystemWindowInsetTop(),w.getSystemWindowInsetRight(),w.getSystemWindowInsetBottom());return w;});
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  web.addJavascriptInterface(new Voice(),"Voz");
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
    String u=r.getUrl().toString();
    if(u.equals(LIB)&&r.isForMainFrame())try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(LIB)));}catch(Exception e){android.widget.Toast.makeText(MainActivity.this,"Abre la biblioteca en un navegador.",0).show();}
    return !u.startsWith(BASE+"app/index.html#");
   }
   public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
    String url=r.getUrl().toString();
    if(url.startsWith(BASE)&&!url.contains(".."))try{
     String p=url.substring(BASE.length()).split("#")[0];
     String type=p.endsWith(".html")?"text/html":p.endsWith(".js")?"application/javascript":p.endsWith(".css")?"text/css":p.endsWith(".png")?"image/png":p.endsWith(".ttf")?"font/ttf":"application/manifest+json";
     return new WebResourceResponse(type,"UTF-8",getAssets().open(p));
    }catch(Exception e){}
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  web.loadUrl(BASE+"app/index.html");
 }
 public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
 protected void onPause(){if(tts!=null)tts.stop();super.onPause();}
 protected void onDestroy(){if(tts!=null)tts.shutdown();web.destroy();super.onDestroy();}
}
