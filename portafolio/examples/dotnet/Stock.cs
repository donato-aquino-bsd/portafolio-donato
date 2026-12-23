// dotnet run --file Stock.cs (.NET 10)
using System;

var changes = new[] { ("A", 3, 7), ("B", 3, 9), ("B", 4, -1), ("B", 4, 9) };
int version = 3, stock = 4;
foreach (var (client, etag, quantity) in changes)
{
    int status = etag != version ? 412 : quantity < 0 ? 422 : 200;
    if (status == 200)
    {
        stock = quantity;
        version++;
    }
    Console.WriteLine($"{client} {status} v{version} stock={stock}");
}
