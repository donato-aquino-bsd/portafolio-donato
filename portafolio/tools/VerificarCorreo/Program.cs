using MailKit.Security;

// Verifico únicamente conexión y autenticación. No creo ni envío mensajes.
if(args.Length!=1){Console.Error.WriteLine("Indica la raíz del perfil profesional.");return 2;}
var root=Path.GetFullPath(args[0]);var values=new Dictionary<string,string>();
foreach(var name in new[]{".env.local",".env.mail.local"}){
 var path=Path.Combine(root,name);if(!File.Exists(path))continue;
 foreach(var line in File.ReadLines(path)){
  var separator=line.IndexOf('=');if(separator<1)continue;
  values[line[..separator].Trim()]=line[(separator+1)..].Trim().Trim('"','\'');
 }
}
if(!values.TryGetValue("PORTFOLIO_MAIL_USER",out var user)||!values.TryGetValue("PORTFOLIO_MAIL_PASSWORD",out var password)||string.IsNullOrWhiteSpace(password)){
 Console.WriteLine("{\"configured\":false,\"messagesSent\":0}");return 3;
}
var stage="connect";
try{
 using var timeout=new CancellationTokenSource(TimeSpan.FromSeconds(35));
 using var smtp=new MailKit.Net.Smtp.SmtpClient{Timeout=25_000};
 await smtp.ConnectAsync("smtp.gmail.com",587,SecureSocketOptions.StartTls,timeout.Token);
 stage="authenticate";
 await smtp.AuthenticateAsync(new SaslMechanismPlain(user,password.Replace(" ","")),timeout.Token);
 await smtp.NoOpAsync(timeout.Token);
 Console.WriteLine("{\"configured\":true,\"tls\":true,\"authenticated\":true,\"messagesSent\":0}");
 await smtp.DisconnectAsync(true,timeout.Token);return 0;
}catch(Exception error){Console.WriteLine(System.Text.Json.JsonSerializer.Serialize(new{authenticated=false,messagesSent=0,stage,error=error.GetType().Name,detail=error.Message.Replace(user,"[account]").Replace(password.Replace(" ",""),"[credential]")}));return 1;}
