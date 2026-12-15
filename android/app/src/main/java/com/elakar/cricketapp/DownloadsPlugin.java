package com.elakar.cricketapp;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Saves a base64 image into the phone's public Downloads folder. */
@CapacitorPlugin(
  name = "Downloads",
  permissions = {
    @Permission(strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE }, alias = "storage")
  }
)
public class DownloadsPlugin extends Plugin {

  @PluginMethod
  public void saveImage(PluginCall call) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q && getPermissionState("storage") != PermissionState.GRANTED) {
      requestPermissionForAlias("storage", call, "storagePermissionCallback");
      return;
    }
    save(call);
  }

  @PermissionCallback
  private void storagePermissionCallback(PluginCall call) {
    if (getPermissionState("storage") == PermissionState.GRANTED) {
      save(call);
    } else {
      call.reject("Storage permission denied");
    }
  }

  private void save(PluginCall call) {
    String filename = call.getString("filename", "scorecard.png");
    String data = call.getString("data");
    if (data == null) {
      call.reject("No image data");
      return;
    }
    try {
      byte[] bytes = Base64.decode(data, Base64.DEFAULT);
      String location;
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, filename);
        values.put(MediaStore.MediaColumns.MIME_TYPE, "image/png");
        values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
        if (uri == null) {
          call.reject("Could not create file");
          return;
        }
        try (OutputStream out = resolver.openOutputStream(uri)) {
          out.write(bytes);
        }
        location = uri.toString();
      } else {
        File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
        dir.mkdirs();
        File file = new File(dir, filename);
        try (FileOutputStream out = new FileOutputStream(file)) {
          out.write(bytes);
        }
        MediaScannerConnection.scanFile(getContext(), new String[] { file.getAbsolutePath() }, null, null);
        location = file.getAbsolutePath();
      }
      JSObject result = new JSObject();
      result.put("location", location);
      call.resolve(result);
    } catch (Exception e) {
      call.reject("Failed to save image: " + e.getMessage());
    }
  }
}
