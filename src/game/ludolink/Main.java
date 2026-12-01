package game.ludolink;
import android.app.*; import android.os.Bundle; import android.content.*; import android.webkit.*; import android.content.pm.PackageManager; import java.io.*;
public class Main extends Activity {
 static final String BASE="https://appassets.androidplatform.net/"; WebView web; PermissionRequest pending;
 public void onCreate(Bundle b){super.onCreate(b);web=new WebView(this);setContentView(web);web.getSettings().setJavaScriptEnabled(true);web.getSettings().setDomStorageEnabled(true);web.getSettings().setAllowFileAccess(false);web.getSettings().setAllowContentAccess(false);web.getSettings().setMediaPlaybackRequiresUserGesture(false);web.addJavascriptInterface(this,"Phone");
 web.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;} public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){for(String f:new String[]{"index.html","app.js","game.js","board.js","pair.js","peerjs.min.js"})if(r.getUrl().toString().equals(BASE+f))try{return new WebResourceResponse(f.endsWith("js")?"application/javascript":"text/html","UTF-8",getAssets().open(f));}catch(IOException ignored){}return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));}});
 web.setWebChromeClient(new WebChromeClient(){public void onPermissionRequest(PermissionRequest r){
 String[] resources=r.getResources();
 if(!"https".equals(r.getOrigin().getScheme())||!"appassets.androidplatform.net".equals(r.getOrigin().getHost())||pending!=null||resources.length!=1){r.deny();return;}
 String permission;
 if(PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resources[0]))permission=android.Manifest.permission.CAMERA;
 else if(PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0]))permission=android.Manifest.permission.RECORD_AUDIO;
 else {r.deny();return;}
 if(checkSelfPermission(permission)==PackageManager.PERMISSION_GRANTED)r.grant(resources);
 else {pending=r;requestPermissions(new String[]{permission},7);}
 }public void onPermissionRequestCanceled(PermissionRequest r){if(pending==r)pending=null;}});web.loadUrl(BASE+"index.html");}
 public void onRequestPermissionsResult(int n,String[] p,int[] g){super.onRequestPermissionsResult(n,p,g);if(n==7&&pending!=null){if(g.length==1&&g[0]==PackageManager.PERMISSION_GRANTED)pending.grant(pending.getResources());else pending.deny();pending=null;}}
 protected void onStop(){super.onStop();web.evaluateJavascript("if(typeof stopVideo==='function')stopVideo()",null);}
 @JavascriptInterface public void share(String code){
  if(code==null||!code.matches("[0-9]{6}"))return;
  runOnUiThread(()->new AlertDialog.Builder(this).setTitle("Share your pairing code")
   .setMessage("Session uses an Account ID instead of your phone number. Both players need Session. Other apps, including SMS, may show your number.")
   .setPositiveButton("Use Session",(d,w)->shareViaSession(code))
   .setNeutralButton("Other apps",(d,w)->startActivity(Intent.createChooser(codeIntent(code),"Choose an app — SMS may show your number")))
   .setNegativeButton("Cancel",null).show());
 }
 private Intent codeIntent(String code){return new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,code);}
 private void shareViaSession(String code){
  try{startActivity(codeIntent(code).setPackage("network.loki.messenger"));}
  catch(ActivityNotFoundException e){new AlertDialog.Builder(this).setTitle("Session unavailable")
   .setMessage("Your code was not sent. Install or update Session on both phones, add each other by Account ID, then try again.")
   .setPositiveButton("Get Session",(d,w)->{try{startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("https://play.google.com/store/apps/details?id=network.loki.messenger")));}catch(ActivityNotFoundException ignored){android.widget.Toast.makeText(this,"Search for Session – Private Messenger in your app store.",android.widget.Toast.LENGTH_LONG).show();}})
   .setNegativeButton("Cancel",null).show();}
 }
 @Override public void onBackPressed(){web.evaluateJavascript("(function(){var s=document.getElementById('settings');if(s&&!s.hidden){showSettings(false);return true;}return false;})()",value->{if(!"true".equals(value))super.onBackPressed();});}
 protected void onDestroy(){web.destroy();super.onDestroy();}
}
