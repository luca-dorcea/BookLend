SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS booklend
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE booklend;

DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  rol ENUM('admin', 'cititor') NOT NULL DEFAULT 'cititor',
  totp_secret VARCHAR(64) NULL,
  totp_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE books (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  reader_id INT UNSIGNED NULL,
  category_id INT UNSIGNED NULL,
  title VARCHAR(100) NOT NULL,
  author VARCHAR(60) NULL,
  year SMALLINT UNSIGNED NULL,
  type VARCHAR(30) NULL,
  genre VARCHAR(40) NULL,
  pages SMALLINT UNSIGNED NULL,
  publisher VARCHAR(60) NULL,
  `condition` ENUM('new', 'good', 'worn') NOT NULL DEFAULT 'good',
  returned BOOLEAN NOT NULL DEFAULT FALSE,
  borrower VARCHAR(50) NULL,
  summary VARCHAR(1000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_books_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_books_reader
    FOREIGN KEY (reader_id) REFERENCES users (id) ON DELETE SET NULL,
  CONSTRAINT fk_books_category
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
  INDEX idx_books_user (user_id)
);

INSERT INTO categories (nume) VALUES ('Ficțiune'), ('Poezie'), ('Non-ficțiune');

INSERT INTO users (id, nume, email, rol, parola_hash) VALUES
  (1, 'Admin', 'admin@booklend.local', 'admin', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S'),
  (2, 'Victor Demo', 'victor@booklend.local', 'cititor', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S'),
  (3, 'Ana', 'ana@booklend.local', 'cititor', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S'),
  (4, 'Mihai', 'mihai@booklend.local', 'cititor', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S'),
  (5, 'Ioana', 'ioana@booklend.local', 'cititor', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S'),
  (6, 'Andrei', 'andrei@booklend.local', 'cititor', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S'),
  (7, 'Elena', 'elena@booklend.local', 'cititor', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S'),
  (8, 'Radu', 'radu@booklend.local', 'cititor', '$2b$10$4tdPkJ0ZayK0VWES8cVYEeKzBHtCzUTQ1DF304.DGCoR5jUkcCG6S');

INSERT INTO books
  (user_id, category_id, title, author, year, type, genre, pages, publisher, `condition`, returned, borrower, summary)
VALUES
  (1, 1, 'Enigma Otiliei', 'George Călinescu', 1938, 'Roman', 'Realist', 504, 'Litera', 'good', FALSE, 'Ana',
   'Rămas orfan, Felix Sima vine la București să studieze medicina și locuiește la tutorele său, avarul moș Costache. Se îndrăgostește de Otilia, fiica vitregă a bătrânului, în timp ce familia Tulea pândește averea casei. Otilia rămâne până la final o enigmă.'),
  (1, 1, 'Maitreyi', 'Mircea Eliade', 1933, 'Roman', 'De dragoste', 200, 'Humanitas', 'new', TRUE, 'Mihai',
   'Allan, un tânăr inginer englez venit în India, se mută la Calcutta în casa șefului său, Narendra Sen. Între el și Maitreyi, fiica acestuia, se naște o iubire pe care familia ei nu o poate accepta. Povestea e spusă sub forma jurnalului lui Allan.'),
  (1, 1, 'Ion', 'Liviu Rebreanu', 1920, 'Roman', 'Realist', 414, 'Hyperion', 'worn', FALSE, 'Ioana',
   'Ion, un flăcău sărac din satul Pripas, e sfâșiat între dragostea pentru Florica și dorința de a avea pământ. Ca să pună mâna pe zestrea Anei, fiica bogatului Vasile Baciu, o seduce și o ia de soție, iar alegerea lui aduce nenorociri asupra tuturor.'),
  (1, 3, 'Amintiri din copilărie', 'Ion Creangă', 1881, 'Memorii', 'Autobiografic', 153, 'Albatros', 'worn', TRUE, NULL,
   'Ion Creangă își amintește copilăria din Humulești: școala de lângă biserică, scăldatul pe furiș, cireșele furate de la mătușa Mărioara și plecarea cu greu de acasă spre seminar. Năzbâtiile lui Nică sunt povestite cu umor și cu nostalgia omului matur.'),
  (1, 1, 'Moara cu noroc', 'Ioan Slavici', 1881, 'Nuvelă', 'Psihologic', 166, 'Astro', 'good', TRUE, NULL,
   'Cizmarul Ghiță ia în arendă un han izolat, Moara cu noroc, ca să-și facă un rost. Lăcomia îl leagă de Lică Sămădăul, șeful porcarilor, iar omul cinstit de la început se pierde treptat, împreună cu familia lui.'),
  (1, 1, 'Baltagul', 'Mihail Sadoveanu', 1930, 'Roman', 'Mitic', 158, 'Gramar', 'good', FALSE, 'Andrei',
   'Vitoria Lipan pornește prin munți să-și caute soțul, ciobanul Nechifor, care nu s-a mai întors de la Dorna. Împreună cu fiul ei, Gheorghiță, reface drumul oilor, află adevărul despre moartea lui și își face singură dreptate.'),
  (1, 1, 'Moromeții', 'Marin Preda', 1955, 'Roman', 'Realist', 304, 'Cartex 2000', 'new', TRUE, NULL,
   'În satul Siliștea-Gumești, cu puțin înainte de război, Ilie Moromete încearcă să-și țină familia și pământul întregi. Datoriile, fiii mai mari care vor să plece la București și propria lui fire ironică îi pun liniștea la încercare.'),
  (1, 1, 'Ultima noapte de dragoste, întâia noapte de război', 'Camil Petrescu', 1930, 'Roman', 'Psihologic', 363, 'Curtea Veche', 'good', TRUE, NULL,
   'Ștefan Gheorghidiu, student la filozofie, își retrăiește pe front, în Primul Război Mondial, căsnicia cu Ela, chinuit de gelozie. Experiența războiului îi schimbă privirea asupra iubirii și asupra lui însuși.'),
  (1, 1, 'Sărmanul Dionis', 'Mihai Eminescu', 1872, 'Nuvelă', 'Fantastic', 259, 'Minerva', 'worn', TRUE, NULL,
   'Dionis, un tânăr sărac și visător, găsește o carte de astrologie care îl lasă să călătorească în timp și în spațiu. Devine călugărul Dan, zboară până în Lună alături de iubita lui și descoperă că timpul și spațiul există doar în mintea omului.'),
  (1, 1, 'Momente și schițe', 'I. L. Caragiale', 1901, 'Schițe', 'Umoristic', 258, 'Editura Tineretului', 'good', TRUE, NULL,
   'Scurte scene din Bucureștiul de la 1900, în care Caragiale își surprinde personajele în tren, la examen, în vizite sau în redacțiile ziarelor. Prin dialoguri vii, scoate la iveală prostia, vanitatea și graba unei lumi pe care o recunoaștem și azi.'),
  (1, 1, 'Povestea lui Harap-Alb', 'Ion Creangă', 1877, 'Basm', 'Fantastic', 102, 'Albatros', 'new', TRUE, NULL,
   'Fiul cel mic al craiului pleacă spre împăratul Verde, dar un spân viclean îi ia locul și îl face slugă, sub numele de Harap-Alb. Ajutat de Sfânta Duminică și de cinci tovarăși ciudați, trece prin încercări grele până ajunge el însuși împărat.'),
  (1, 1, 'Mara', 'Ioan Slavici', 1894, 'Roman', 'Realist', 277, 'Cartex 2000', 'good', TRUE, NULL,
   'Mara, o văduvă săracă din Radna, vinde poame la târg și strânge bănuț cu bănuț pentru cei doi copii, Persida și Trică. Iubirea Persidei pentru Națl, fiul măcelarului neamț, aduce în familie conflicte între neamuri și între generații.'),
  (1, 1, 'Pădurea spânzuraților', 'Liviu Rebreanu', 1922, 'Roman', 'Psihologic', 280, 'Minerva', 'worn', TRUE, NULL,
   'Ofițerul Apostol Bologa, român din armata austro-ungară, semnează condamnarea la moarte a unui dezertor ceh. Trimis apoi pe frontul românesc, e sfâșiat între datoria de soldat și conștiința lui de român.'),
  (1, 1, 'Alexandru Lăpușneanul', 'Costache Negruzzi', 1840, 'Nuvelă', 'Istoric', 166, 'Gramar', 'good', TRUE, NULL,
   'Alexandru Lăpușneanul revine pe tronul Moldovei hotărât să se răzbune pe boierii care l-au trădat. Domnia lui crudă culminează cu uciderea a 47 de boieri, până când otrava îi pune capăt vieții.'),
  (1, 1, 'Hanu-Ancuței', 'Mihail Sadoveanu', 1928, 'Povestiri', 'Istoric', 429, 'Editura pentru Literatură', 'worn', TRUE, NULL,
   'La un han de pe drumurile Moldovei, la lumina focului și la un pahar de vin, călători de tot felul își spun pe rând povestirile. Comisul Ioniță, căpitanul de mazili și ceilalți aduc la viață o Moldovă veche, plină de întâmplări și de oameni ciudați.'),
  (1, 1, 'Craii de Curtea-Veche', 'Mateiu I. Caragiale', 1929, 'Roman', 'Decadent', 128, 'Herra', 'new', TRUE, NULL,
   'Trei boieri rafinați, Pașadia, Pantazi și naratorul, rătăcesc nopțile prin Bucureștiul de la începutul secolului XX. Însoțiți de vulgarul Gore Pirgu, coboară într-o lume a desfrâului, descrisă într-o proză de o frumusețe rară.'),
  (1, 1, 'Dubliners', 'James Joyce', 1914, 'Povestiri', 'Realist', 264, 'Humanitas Fiction', 'good', TRUE, NULL,
   'Cincisprezece povestiri despre oameni obișnuiți din Dublinul de la 1900: copii, funcționari, femei singure, petrecăreți. Fiecare ajunge la o clipă în care își vede limpede viața, de obicei prea târziu ca s-o mai schimbe.'),
  (1, 3, 'Jurnalul fericirii', 'Nicolae Steinhardt', 1991, 'Jurnal', 'Autobiografic', 438, 'Dacia', 'good', TRUE, NULL,
   'Arestat în 1959 pentru că a refuzat să depună mărturie împotriva prietenilor lui, Nicolae Steinhardt descoperă credința în închisoare și se botează acolo. Jurnalul împletește amintiri din detenție, reflecții și lecturi.'),
  (1, NULL, 'The Little Prince', 'Antoine de Saint-Exupéry', 1943, 'Poveste', 'Fantastic', 128, 'RAO', 'new', TRUE, NULL,
   'Un aviator rămas în deșertul Sahara întâlnește un băiețel venit de pe o planetă mică, unde a lăsat în urmă un trandafir. Din poveștile prințului despre adulții ciudați întâlniți pe drum se naște o lecție despre prietenie și responsabilitate.'),
  (1, 1, 'The Old Man and the Sea', 'Ernest Hemingway', 1952, 'Nuvelă', 'Realist', 127, 'Scribner', 'good', TRUE, NULL,
   'Santiago, un pescar bătrân din Cuba, n-a mai prins nimic de 84 de zile. Iese singur departe în larg, unde prinde un pește uriaș cu care se luptă zile întregi, apoi trebuie să-și apere prada de rechini pe drumul spre casă.'),
  (1, 1, 'The Metamorphosis', 'Franz Kafka', 1915, 'Nuvelă', 'Absurd', 191, 'Polirom', 'worn', TRUE, NULL,
   'Gregor Samsa, un comis-voiajor care își întreține familia, se trezește într-o dimineață transformat într-o insectă uriașă. Închis în camera lui, devine o povară pentru cei pe care i-a ajutat, iar familia se schimbă încet față de el.'),
  (1, 1, 'Crime and Punishment', 'F. M. Dostoievski', 1866, 'Roman', 'Psihologic', 624, 'Vintage', 'good', TRUE, NULL,
   'Raskolnikov, un student sărac din Sankt Petersburg, ucide o cămătăreasă bătrână, convins că oamenii neobișnuiți au dreptul să treacă peste lege. Urmărit de anchetatorul Porfiri și de propria conștiință, găsește sprijin în Sonia.'),
  (1, 1, 'One Hundred Years of Solitude', 'Gabriel García Márquez', 1967, 'Roman', 'Realism magic', 480, 'RAO', 'new', TRUE, NULL,
   'Șapte generații ale familiei Buendía trăiesc în Macondo, satul întemeiat de José Arcadio Buendía în mijlocul junglei. Războaie, iubiri, invenții și minuni se repetă din tată în fiu, într-o poveste în care realul și fabulosul se amestecă firesc.'),
  (1, 1, '1984', 'George Orwell', 1949, 'Roman', 'Distopic', 384, 'Polirom', 'new', FALSE, 'Elena',
   'În Oceania, Partidul și Fratele cel Mare supraveghează totul, iar istoria e rescrisă zi de zi. Winston Smith, funcționar la Ministerul Adevărului, începe să țină un jurnal secret și se îndrăgostește de Julia, deși orice gând liber e o crimă.'),
  (1, 1, 'The Master and Margarita', 'Mihail Bulgakov', 1967, 'Roman', 'Fantastic', 520, 'Humanitas', 'good', TRUE, NULL,
   'Diavolul sosește în Moscova anilor ''30 sub numele de profesor Woland, cu o suită bizară, și dă peste cap viața orașului. În paralel, Margareta încearcă să-l salveze pe Maestru, un scriitor care a scris un roman despre Pilat din Pont.'),
  (1, 1, 'Pride and Prejudice', 'Jane Austen', 1813, 'Roman', 'De dragoste', 365, 'Corint', 'worn', TRUE, NULL,
   'Familia Bennet are cinci fete de măritat, iar sosirea bogatului domn Bingley în vecinătate stârnește speranțe. Elizabeth, cea mai isteață dintre surori, îl judecă greșit pe orgoliosul domn Darcy, până când amândoi își învață lecția.'),
  (1, 1, 'The Hobbit', 'J. R. R. Tolkien', 1937, 'Roman', 'Fantasy', 300, 'Houghton Mifflin', 'good', TRUE, NULL,
   'Bilbo Baggins, un hobbit care își iubește liniștea, e convins de vrăjitorul Gandalf să plece cu treisprezece pitici să recucerească o comoară păzită de dragonul Smaug. Pe drum găsește un inel fermecat și descoperă cât de curajos poate fi.'),
  (1, 1, 'The Lord of the Rings: The Fellowship of the Ring', 'J. R. R. Tolkien', 1954, 'Roman', 'Fantasy', 571, 'RAO', 'good', FALSE, 'Radu',
   'Frodo Baggins moștenește de la Bilbo Inelul Stăpân, făurit de Sauron ca să domine lumea. Ca să-l distrugă, pleacă din Comitat cu prietenii lui, iar la Rivendell se formează Frăția: nouă tovarăși care pornesc spre Mordor.'),
  (1, 1, 'The Lord of the Rings: The Two Towers', 'J. R. R. Tolkien', 1954, 'Roman', 'Fantasy', 514, 'RAO', 'new', TRUE, NULL,
   'Frăția s-a destrămat. Aragorn, Legolas și Gimli îi urmăresc pe orcii care i-au răpit pe Merry și Pippin și ajung să lupte alături de Rohan, în timp ce Frodo și Sam se îndreaptă spre Mordor, călăuziți de Gollum.'),
  (1, 1, 'The Lord of the Rings: The Return of the King', 'J. R. R. Tolkien', 1955, 'Roman', 'Fantasy', 572, 'RAO', 'new', TRUE, NULL,
   'Războiul ajunge la Minas Tirith, unde Gondor și Rohan țin piept armatelor lui Sauron, iar Aragorn își revendică tronul. Între timp, Frodo și Sam ajung în inima Mordorului, la muntele de foc în care Inelul poate fi distrus.'),
  (2, 2, 'Plumb', 'George Bacovia', 1916, 'Poezii', 'Simbolist', NULL, NULL, 'worn', FALSE, 'Daria',
   'Volumul de debut al lui George Bacovia adună poezii despre singurătate, ploaie și orașe de provincie cenușii. Culorile grele și repetițiile dau impresia unei lumi apăsătoare, din care nu se poate ieși.'),
  (2, 2, 'Poemele luminii', 'Lucian Blaga', 1919, 'Poezii', 'Expresionist', NULL, NULL, 'good', TRUE, NULL,
   'Debutul în poezie al lui Lucian Blaga. Se deschide cu „Eu nu strivesc corola de minuni a lumii” și vorbește despre lumină, iubire și taină, pe care poetul vrea să le sporească, nu să le explice.'),
  (2, 3, 'Sapiens', 'Yuval Noah Harari', 2011, 'Eseu', 'Istoric', NULL, NULL, 'new', TRUE, NULL,
   'Yuval Noah Harari povestește istoria omenirii, de la primii Homo sapiens până astăzi. Cartea pornește de la trei mari schimbări: revoluția cognitivă, cea agricolă și cea științifică.');

UPDATE books
JOIN users ON users.nume = books.borrower
SET books.reader_id = users.id, books.borrower = NULL
WHERE books.user_id = 1;
