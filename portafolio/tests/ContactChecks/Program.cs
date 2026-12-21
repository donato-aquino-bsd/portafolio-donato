using System.Net;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Primitives;

var pass=0;
void Check(bool condition,string label){if(!condition)throw new Exception(label);Console.WriteLine("PASS "+label);pass++;}
IConfiguration Config(bool ready=true)=>new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?>{
 ["PortfolioContact:WhatsApp"]="+1 202 555 0100",["PortfolioContact:Enabled"]="true",["PortfolioContact:Transport"]="microsoft",["PortfolioContact:RecipientEmail"]="owner@example.test",["PortfolioContact:SenderEmail"]="sender@example.test",["PortfolioContact:ClientId"]=ready?"test-client":"",["PortfolioContact:RefreshToken"]="test-refresh"
}).Build();
FormCollection Form(Guid? id=null,string email="visitor@example.test",string message="Consulta técnica de prueba con suficiente detalle.",bool consent=true,IFormFile? file=null)=>new(new Dictionary<string,StringValues>{
 ["requestId"]=(id??Guid.NewGuid()).ToString(),["name"]="Persona de prueba",["email"]=email,["message"]=message,["topic"]="proposal",["consent"]=consent?"true":"false",["tools"]=new StringValues(["angular","sql"])
},new FormFileCollection{ }.With(file));
async Task Expect(PortfolioContact service,FormCollection form,string code){try{await service.Submit(form,CancellationToken.None);throw new Exception("Expected "+code);}catch(ContactError error){Check(error.Code==code,code);}}

var transport=new FakeTransport();var contact=new PortfolioContact(Config(),transport);
await Expect(contact,Form(email:"invalid"),"invalid_fields");
await Expect(contact,Form(message:"breve"),"invalid_fields");
await Expect(contact,Form(consent:false),"invalid_fields");
var file=new FormFile(new MemoryStream("%PDF-1.7\n"u8.ToArray()),0,9,"files","not-allowed.exe");
await Expect(contact,Form(file:file),"file_type");
var large=new FormFile(new MemoryStream(new byte[PortfolioContact.FileLimit+1]),0,PortfolioContact.FileLimit+1,"files","large.pdf");
await Expect(contact,Form(file:large),"file_size");
Check(transport.Sends==0,"validation does not send email");
await Expect(new PortfolioContact(Config(false),transport),Form(),"not_configured");
Check(transport.Sends==0,"unconfigured provider does not send");

var requestId=Guid.NewGuid();var form=Form(id:requestId,message:"<script>alert('x')</script> Mensaje de propuesta técnica.");
var result=JsonSerializer.SerializeToElement(await contact.Submit(form,CancellationToken.None));
Check(result.GetProperty("state").GetString()=="accepted"&&transport.Sends==1,"provider acceptance required");
using(var payload=JsonDocument.Parse(transport.LastBody!)){
 var message=payload.RootElement.GetProperty("message");
 Check(message.GetProperty("toRecipients")[0].GetProperty("emailAddress").GetProperty("address").GetString()=="owner@example.test","recipient fixed by server");
 Check(message.GetProperty("replyTo")[0].GetProperty("emailAddress").GetProperty("address").GetString()=="visitor@example.test","reply goes to visitor");
 var html=message.GetProperty("body").GetProperty("content").GetString()!;
 Check(html.Contains("&lt;script&gt;")&&!html.Contains("<script>"),"HTML encodes submitted content");
 Check(html.Contains("background:#081321")&&html.Contains(requestId.ToString()),"branded HTML and reference");
}
await contact.Submit(form,CancellationToken.None);Check(transport.Sends==1,"repeated request does not resend");
await Expect(contact,Form(id:requestId,message:"Contenido diferente para la misma referencia de solicitud."),"changed_request");
var uncertainTransport=new FakeTransport{FailOnSend=true};var uncertain=new PortfolioContact(Config(),uncertainTransport);var uncertainForm=Form();
await Expect(uncertain,uncertainForm,"send_uncertain");await Expect(uncertain,uncertainForm,"send_uncertain");
Check(uncertainTransport.Sends==1,"uncertain delivery does not retry");
var attachmentTransport=new FakeTransport();var attachmentService=new PortfolioContact(Config(),attachmentTransport);
var attachmentBytes=Encoding.UTF8.GetBytes("Consulta de revisión del formulario.");
var attachment=new FormFile(new MemoryStream(attachmentBytes),0,attachmentBytes.Length,"files","original-name.txt");
await attachmentService.Submit(Form(file:attachment),CancellationToken.None);
using(var body=JsonDocument.Parse(attachmentTransport.LastBody!)){
 var attached=body.RootElement.GetProperty("message").GetProperty("attachments")[0];
 Check(attached.GetProperty("name").GetString()=="adjunto-1.txt","attachment gets a server name");
 Check(Convert.FromBase64String(attached.GetProperty("contentBytes").GetString()!).SequenceEqual(attachmentBytes),"attachment bytes preserved");
}
var waTransport=new FakeTransport();var wa=new PortfolioContact(Config(),waTransport);
var waResult=JsonSerializer.SerializeToElement(wa.PrepareWhatsApp(Form(message:"Una propuesta con acentos: integración & datos + APIs.")));
var waUrl=waResult.GetProperty("url").GetString()!;
Check(waUrl.StartsWith("https://wa.me/12025550100?text="),"WhatsApp destination uses server configuration");
var waText=Uri.UnescapeDataString(waUrl.Split("?text=")[1]);
Check(waText.Contains("Hola Donato, soy Persona de prueba")&&waText.Contains("Propuesta de proyecto"),"WhatsApp greeting and intent");
Check(waText.Contains("Angular / Frontend, SQL Server")&&waText.Contains("integración & datos + APIs."),"WhatsApp labels and encoding preserve content");
Check(waTransport.Sends==0,"preparing WhatsApp never sends an email or a chat");
foreach(var invalid in new[]{Form(email:"bad"),Form(consent:false),Form(message:"breve")}){
 try{wa.PrepareWhatsApp(invalid);throw new Exception("Invalid WhatsApp form accepted");}catch(ContactError error){Check(error.Code=="invalid_fields","WhatsApp validates required fields");}
}
var absent=new PortfolioContact(new ConfigurationBuilder().Build(),waTransport);
Check(!absent.WhatsAppReady,"missing WhatsApp destination disables channel");
try{absent.PrepareWhatsApp(Form());throw new Exception("Missing phone accepted");}catch(ContactError error){Check(error.Code=="not_configured","WhatsApp requires configured destination");}
Console.WriteLine($"{pass} checks passed; no external messages or network calls.");

static class Files{public static FormFileCollection With(this FormFileCollection files,IFormFile? file){if(file!=null)files.Add(file);return files;}}
sealed class FakeTransport:HttpMessageHandler,IHttpClientFactory{
 public int Sends;public bool FailOnSend;public string? LastBody;
 public HttpClient CreateClient(string name)=>new(this,false);
 protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request,CancellationToken token){
  if(request.RequestUri!.Host=="login.microsoftonline.com")return new(HttpStatusCode.OK){Content=new StringContent("{\"access_token\":\"test-token\",\"expires_in\":3600}",Encoding.UTF8,"application/json")};
  if(request.RequestUri.Host!="graph.microsoft.com")throw new Exception("Unexpected outbound host");
  Sends++;LastBody=await request.Content!.ReadAsStringAsync(token);if(FailOnSend)throw new HttpRequestException("Simulated uncertain delivery");return new(HttpStatusCode.Accepted);
 }
}
