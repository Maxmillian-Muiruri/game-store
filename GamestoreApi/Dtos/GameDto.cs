namespace GameStore.Api.Dtos;

//Dto is a  contract betwn the client and server since it represnets
public record GameDto(
    int Id,
    string Name,
    string Genre,
    decimal Price,
    DateOnly ReleaseDate
    );