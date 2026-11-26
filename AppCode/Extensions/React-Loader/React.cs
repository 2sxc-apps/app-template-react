using System.Linq;
using System.Text.RegularExpressions;
using ToSic.Razor.Blade;

namespace AppCode.Extensions.React
{
  public class React : Custom.Hybrid.CodeTyped
  {
    /// <summary>
    /// These helpers are used by the CSHTML code which loads the React (Vite) app.
    /// They do a bunch of things, like switching between testing/live code and more.
    /// </summary>

    /// <summary>
    /// CSS class of the element the React app mounts into - must match the selector in main.tsx
    /// </summary>
    public const string MountClass = "sxc-react-app";

    // ------------------------------ Get from Generated HTML ------------------------------
    // load the Vite generated index.html file and keep only the important parts
    public string ImportReactHtml(string edition, string appPath = "")
    {
      // 1. Build the path to where the react app is stored
      var editionPath = Text.Has(edition) ? edition + "/" : "";
      var cleanAppPath = (appPath ?? "").Trim('/');
      var resourcesPath = App.Folder.Url + "/" + editionPath + cleanAppPath;
      var indexFile = App.Folder.PhysicalPath + @"\" + (editionPath + cleanAppPath).Replace("/", @"\") + @"\index.html";

      string html_orig;

      /// <summary>
      /// Read contents from index.html
      /// </summary>
      try
      {
        html_orig = System.IO.File.ReadAllText(indexFile);
      }
      catch
      {
        return "Error trying to access '" + indexFile + "' - it probably doesn't exist";
      }

      /// <summary>
      /// Get only the body contents (Vite: just <div id="root"></div>)
      /// </summary>
      var html = Regex.Match(html_orig, "<body.*?>(.*?)</body>", RegexOptions.Singleline).Groups[1].Value;

      /// <summary>
      /// Get scripts and stylesheets - Vite puts them into the <head>
      /// </summary>
      var head = Regex.Match(html_orig, "<head.*?>(.*?)</head>", RegexOptions.Singleline).Groups[1].Value;
      html += string.Concat(Regex
        .Matches(head, "<script.*?</script>|<link rel=\"stylesheet\".*?>", RegexOptions.Singleline)
        .Cast<Match>()
        .Select(m => m.Value));

      /// <summary>
      /// Change stylesheet and script paths, e.g. "./assets/index-abc.js" -> "{resourcesPath}/assets/index-abc.js"
      /// Absolute urls (http:, https:, //) are left untouched
      /// </summary>
      html = Regex.Replace(html, "(src|href)=\"(?!https?:|//)(?:\\.?/)?(.*?)\"", "$1=\"" + resourcesPath + "/$2\"");

      /// <summary>
      /// Replace the Vite root element with our mount point incl. the edition
      /// </summary>
      html = html.Replace("<div id=\"root\"></div>", MountTag(edition, resourcesPath + "/"));

      return html;
    }

    /// <summary>
    /// This returns the tag needed to hot-load the react app from the Vite dev server
    /// </summary>
    public string GetLocalDevTag(string localDevServer, string edition = "local")
    {
      return MountTag(edition, localDevServer + "/",
        "This loads all scripts from " + localDevServer + " using the same protocol (http/https) as the current site uses. "
        + "If you see this message, your local dev is either not running, or the configuration is wrong. <br>"
        + "It should be running on localhost:5173 (<code>npm run local</code>) and use the same protocol as this website. <br><br>"
        + "Special note: if your site is running with ssl then you'll want to use <code>npm run local-ssl</code>. Chrome will then complain that it doesn't know the security certificate. "
        + "In this case, first browse to <a href='https://localhost:5173/@vite/client' target='_blank'>a file hosted by the local server</a> and tell Chrome it's safe.");
    }

    // ------------------------------- Private Functions ------------------------------
    private string MountTag(string edition, string distPath, string content = "")
    {
      return "<div class=\"" + MountClass + "\""
        + " " + Tag.Attr("edition", edition)
        + " " + Tag.Attr("api-edition", edition)
        + (Text.Has(distPath) ? " " + Tag.Attr("react-path", distPath) : "")
        + ">" + content + "</div>";
    }
  }
}
