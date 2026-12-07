# Code City · 00 The Underground

Prototip estàtic de Code City i del districte 00, ambientat l’any 2186. La web es pot usar en valencià, castellà o anglés. Tria l’idioma al mapa o en la benvinguda de C.L.A.R.A. La preferència es desa al navegador i el passaport és el mateix en les tres llengües. Els noms narratius de les missions i les eixides de GDScript conserven l’anglés original.

## Executar

Descomprimix el ZIP i obri `index.html` amb un navegador modern. El joc funciona sense instal·lació ni peticions externes. Per a una prova estable del passaport, es recomana servir la carpeta amb HTTP. Amb Python instal·lat, executa `python -m http.server 8000` dins de la carpeta i obri `http://localhost:8000`. Usa sempre la mateixa adreça, port i perfil del navegador. La persistència en mode fitxer depén del navegador.

Amb Node.js instal·lat, executa `node verify.cjs` per comprovar el motor, la ruta mínima d’E2, la cobertura dels tres itineraris i la lectura i validació de passaports.

## Projecte base de Godot

La ruta comuna és E1–E4. En E3 trobaràs enllaços a Godot 4 i al projecte base `Code-City-Godot-Base.zip`. Descomprimix el ZIP, importa `project.godot` des de Godot i executa el projecte. En el panell **Eixida** ha d’aparéixer `System online`. En E3 s’edita `exercise.gd`. En E4, descarrega E4-exercise.gd i usa’l per substituir exercise.gd en una còpia del projecte d’E3. Corregix els errors abans d’executar el projecte.

## Districte 01 · Neon Market

La ruta introduïx variables, tipus, operadors i proves. La Ruta de Neon Market exporta el seu propi informe per a Aules. El passaport JSON conserva el progrés dels dos districtes. Els CXP del cas extra queden pendents de revisió docent.

## GitHub Pages

1. Puja els fitxers descomprimits a l’arrel del repositori, amb `index.html` al mateix nivell que `content.js`, `engine.js` i `theme.css`.
2. En la configuració de **Pages**, activa el desplegament des de la branca `main` i la carpeta arrel.
3. Obri l’URL que indique GitHub Pages. Els recursos usen rutes relatives i funcionen també en un repositori amb subruta.
4. Si vens de la versió local, exporta el JSON abans de canviar d’URL i importa’l en la versió publicada.

## Passaport i entregues

La portada és el mapa a pantalla completa amb els districtes 00–13. En una primera visita, C.L.A.R.A. demana el nom o permet carregar un passaport existent. El diàleg deixa d’aparéixer quan el navegador té un passaport amb nom o progrés. Els controls del passaport i la navegació es troben dins del districte. Els districtes 00 i 01 es poden jugar. Els altres punts indiquen que el districte està en preparació. El nom o àlies es desa en el mateix passaport que abans. Si el nom d’un JSON importat és diferent del nom local, es mostra en la confirmació. Açò ajuda a detectar una còpia equivocada. Un JSON i les dades del navegador es poden editar, de manera que la identitat i l’autoria es revisen en Aules. Per a una comprovació individual, demana una modificació breu del programa, una predicció o una explicació del recorregut.

El passaport es guarda al navegador amb la clau estable `code-city-underground:passport` i l’esquema `version: 1`. Les actualitzacions compatibles poden conservar esta clau i l’esquema. Per a un canvi d’esquema futur, caldrà afegir una migració al lector. La importació comprova el paisatge, la versió i l’estructura abans de demanar confirmació. Conserva una còpia del JSON si canvies de navegador o dispositiu. Els fitxers són editables i el passaport té finalitat formativa.

- **00.1 Mission Report** — Entrega manual del JSON, l’informe TXT i els fitxers `.gd` de les missions realitzades. El TXT inclou les evidències guardades i les propostes d’ampliació.
- **00.2 Certification** — Revisió docent en Aules dels sis indicadors A01–A06, sense una nova entrega per defecte.
- **00.3 Beyond the Mission** — Entrega voluntària de les ampliacions i els fitxers corresponents. Els XP+ visibles a la web són propostes pendents de validació.

## Estructura i límits

- `engine.js` conté el motor, la interfície i les regles comunes dels tipus de missió.
- `content.js` conté el districte, les dades didàctiques, les missions, la matriu i el tauler.
- Les tres imatges JPG il·lustren la ciutat, la central de comunicacions i el túnel de manteniment.
- `theme.css` conté l’ambientació visual. `index.html` és el punt d’entrada.
- Motor creat per a este lliurament. La carpeta de treball estava buida i el xat de referència no incloïa fitxers del motor anterior.
- E1 i E2 tenen comprovació local. Els esborranys textuals es guarden mentre escrius, i l’edició d’E1/E2 abans de superar-los és temporal. El pseudocodi d’E2 es registra en arribar al terminal.
- E3, E4, M1 i X1 recullen text i codi. L’execució de GDScript és externa. Queden pendents l’autocorrecció externa, les diapositives de briefing, la verificació curricular.
- La publicació en GitHub Pages i la configuració d’Aules es fan fora del prototip.