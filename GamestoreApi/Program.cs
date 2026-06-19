using System.Reflection.Metadata;
using GameStore.Api.Endpoints;
using GameStore.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddValidation();
builder.AddGameStoreDb();





var app = builder.Build();

app.MapGenresEndpoints();
app.MapGamesEndpoints();


app.MigrateDb();

app.Run();