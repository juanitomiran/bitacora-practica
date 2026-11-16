
const readline = require("readline");
const fs = require("fs");

const entrada = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function preguntar(mensaje) {
    return new Promise(resolve => {
        entrada.question(mensaje, resolve);
    });
}

const lista_marca = ["hp", "lenovo", "dell", "samsung", "apple"];
const archivo = "equipos.json";

function cargar_data() {
    try {
        const datos = fs.readFileSync(archivo, "utf8");
        return JSON.parse(datos);
    } catch (error) {
        return [];
    }
}

function guardar(lista_equipo) {
    fs.writeFileSync(archivo, JSON.stringify(lista_equipo, null, 2));
}

async function main() {
    let lista_equipo = cargar_data();

    console.log("\n--- INVENTARIO ---");

    while (true) {
        console.log("\n1. Agregar equipo");
        console.log("2. Listar equipo");
        console.log("3. Buscar equipo por marca");
        console.log("4. Salir del programa");
        console.log("5. Cantidad total de equipos");
        console.log("6. Cantidad de marcas");
        console.log("7. Marca más repetida");

        let opcion = (await preguntar("Seleccione una opción: ")).trim();

        if (opcion === "1") {
            let nombre = (await preguntar("Ingresa el nombre del equipo: ")).trim();

            if (nombre === "") {
                console.log("El nombre no puede estar vacío.");
            } else if (lista_equipo.some(equipo => equipo.toLowerCase() === nombre.toLowerCase())) {
                console.log("El equipo ya existe en el inventario.");
            } else {
                lista_equipo.push(nombre);
                guardar(lista_equipo);
                console.log("¡Equipo agregado y guardado con éxito!");
            }

        } else if (opcion === "2") {
            console.log("\nEquipos en inventario:");

            if (lista_equipo.length === 0) {
                console.log("No hay equipos registrados.");
            } else {
                for (let equipo of lista_equipo) {
                    console.log(equipo);
                }
            }

        } else if (opcion === "3") {
            let marca = (await preguntar("Ingresa la marca que deseas buscar: ")).trim().toLowerCase();

            let encontrados = lista_equipo.filter(equipo =>
                equipo.toLowerCase().startsWith(marca)
            );

            if (lista_marca.includes(marca) && encontrados.length > 0) {
                console.log("Equipos encontrados de la marca " + marca + ":");
                for (let equipo of encontrados) {
                    console.log(equipo);
                }
            } else {
                console.log("No hay equipos registrados de esa marca.");
            }

        } else if (opcion === "4") {
            console.log("Saliendo del programa...");
            break;

        } else if (opcion === "5") {
            console.log("La cantidad de equipos en el inventario es:", lista_equipo.length);

        } else if (opcion === "6") {
            console.log("La cantidad de marcas permitidas es:", lista_marca.length);

        } else if (opcion === "7") {
            if (lista_equipo.length === 0) {
                console.log("No hay equipos para calcular la marca más repetida.");
            } else {
                let conteo = {};

                for (let equipo of lista_equipo) {
                    let marcaEncontrada = lista_marca.find(marca =>
                        equipo.toLowerCase().startsWith(marca)
                    );

                    if (marcaEncontrada) {
                        conteo[marcaEncontrada] = (conteo[marcaEncontrada] || 0) + 1;
                    }
                }

                let marcas = Object.keys(conteo);

                if (marcas.length === 0) {
                    console.log("No se encontraron equipos de las marcas permitidas.");
                } else {
                    let mayor = Math.max(...Object.values(conteo));
                    let repetidas = marcas.filter(marca => conteo[marca] === mayor);

                    console.log("La marca más repetida es:", repetidas.join(", "));
                    console.log("Cantidad:", mayor);
                }
            }

        } else {
            console.log("Opción no válida. Elige entre 1 y 7.");
        }
    }

    entrada.close();
}

main();
