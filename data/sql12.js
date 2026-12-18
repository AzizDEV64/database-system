// SQL 12: veriyi değiştirmek (kaynak: inglizce/SQL/12-1.pdf, 12-2.pdf). SQL 10 ve 11 henüz yok; no: 19 ve 20 onlara ayrıldı.
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre. DML komutları ve sonuçları gerçek PostgreSQL'de denendi
// (copy_ tabloları employees'e email ve phone_number eklenerek kuruldu).
// Kullanıcı "Oracle hiç olmayacak" dedi: SYSDATE, '' ile NULL, DATE'te saat, Oracle tablo özeti gibi Oracle'a özel şeyler çıkarıldı;
// PostgreSQL'deki davranış (CREATE TABLE … AS hiçbir kısıtı kopyalamaz, '' boş metindir, DATE saat tutmaz) düz cümleyle anlatılır.
// Sessiz düzeltmeler: HAVING GROUP BY'dan sonra, FOR UPDATE ORDER BY'dan sonra yazıldı; dolu tabloya NOT NULL kolon eklenemeyeceği
// için ALTER TABLE'daki NOT NULL çıkarıldı; NOT NULL hatası örneği kopya yerine employees'te gösterilir.
// sqlcode() sek.js'te, NULLV sql2.js'te tanımlı. no: 21 sadece sıralama ve test adresi (#/test/21) içindir.

SECTIONS.push({
  no: 21,
  label: 'SQL 12',
  title: 'Veriyi değiştirmek (INSERT, UPDATE, DELETE)',
  en: 'Database Programming with SQL, Section 12',
  quizSub: 'SQL Section 12 quiz',
  desc: 'Tabloya satır eklemeyi, var olan satırları değiştirmeyi ve silmeyi, bu sırada kısıtların seni nasıl durdurduğunu öğreneceksin.',
  lessons: [
    // -------------------------------------------------------------- SQL 12-1
    {
      id: 'sql-12-1',
      label: 'SQL 12-1',
      title: 'INSERT ile satır eklemek',
      en: 'INSERT Statements',
      html: `
${h2('Veriyi değiştirmek')}
<p>Şimdiye kadar veritabanından sadece veri okudun. İş hayatında veritabanları sürekli değişir: okulun öğrenci veritabanına her gün yeni kayıtlar eklenir, var olanlar güncellenir ve silinir. Bu değişiklikler yapılmazsa veritabanı kısa sürede işe yaramaz hâle gelir.</p>
${term(`DML`, `Veriyi değiştiren komutlar`, `<p>DML (data manipulation language), veritabanındaki veriyi değiştiren komutlardır: satır eklemek için INSERT, değiştirmek için UPDATE, silmek için DELETE.</p>`, {
  star: true,
  exam: `Data manipulation language (DML) statements make changes to a database`,
})}

${h2('Önce tabloyu kopyala')}
<p>Gerçek bir veritabanı yöneticisi gibi tablolarını değiştirmekten de eski hâline getirmekten de sen sorumlusun. Asıl tabloları bozmamak için her tablonun bir kopyasını çıkarır ve alıştırmaları kopyada yaparsın; kopyayı yanlışlıkla bozarsan asıl tablodan yeniden kurarsın. Kopyaya ${sqlcode('copy_tablename')} adını verirsin:</p>
${sql(`CREATE TABLE copy_employees
AS (SELECT *
    FROM employees);`)}
<p>Kopyada kolonların veri tipleri aynen gelir, ama hiçbir kısıt gelmez: birincil anahtar, yabancı anahtar (tablolar arasındaki ilişki kuralları) ve NOT NULL kısıtları kopyalanmaz. Kopyanın yapısına ${sqlcode('\\d copy_employees')} ile, içeriğine ${sqlcode('SELECT * FROM copy_employees;')} ile bakarsın (SQL 2-1).</p>

${h2('INSERT')}
${term(`INSERT INTO`, `Tabloya satır eklemek`, `<p>INSERT tabloya yeni bir satır ekler; bunun için üç şey ister: tablonun adı, doldurulacak kolonların adları ve her kolon için bir değer.</p>`, {
  star: true,
  exam: `The INSERT statement is used to add a new row to a table`,
})}
${term(`Explicit insert`, `Kolonları tek tek yazmak`, `<p>Kolonların adlarını yazıp değerleri aynı sırayla verdiğin INSERT’tir; sayılar tırnaksız yazılır.</p>`, {
  exam: `This statement explicitly lists each column as it appears in the table`,
  more: `<p>Kolonları istediğin sırada da yazabilirsin, yeter ki değerler de aynı sırada olsun; ama bunun bir faydası yoktur.</p>`,
})}
${sql(`INSERT INTO copy_departments
  (department_id, department_name, manager_id, location_id)
VALUES (200, 'Human Resources', 205, 1500);`)}
${dbTable('copy_departments’e eklenen satır', ['department_id', 'department_name', 'manager_id', 'location_id'], [['200', 'Human Resources', '205', '1500']])}
${term(`Implicit insert`, `Kolon adlarını yazmamak`, `<p>Kolon adlarını yazmazsan değerler tablodaki kolon sırasıyla (${sqlcode('\\d')}’de gördüğün sıra) birebir aynı olmalı ve her kolona bir değer vermelisin.</p>`, {
  exam: `The values for each column must match exactly the default order in which they appear in the table, and a value must be provided for each column`,
})}
${sql(`INSERT INTO copy_departments
VALUES (210, 'Estate Management', 102, 1700);`)}
${dbTable('copy_departments’e eklenen satır', ['department_id', 'department_name', 'manager_id', 'location_id'], [['210', 'Estate Management', '102', '1700']], [], {
  note: `Sorgu çalışır, ama ne yaptığını açıkça görmek için kolon adlarını yazmak daha iyidir.`,
})}
${mix('Eksik değer', `Kolon adlarını yazmadan eksik değer verirsen PostgreSQL kalan kolonları NULL bırakır; fazla değer verirsen “INSERT has more expressions than target columns” hatası alırsın. Yine de her kolona bir değer ver.`)}

${h2('Önce tabloya bak')}
<p>Satır eklemeden önce ${sqlcode('\\d')} ile tablonun yapısına bakarsın: her kolonun kabul ettiği veri tipini, ne kadar veri sığdığını ve NULL’a izin verilip verilmediğini görürsün. employees tablosunun yapısı:</p>
${dbTable('employees', ['Column', 'Type', 'Nullable'], [
  ['employee_id', 'numeric(6,0)', 'not null'],
  ['first_name', 'character varying(20)', ''],
  ['last_name', 'character varying(25)', 'not null'],
  ['email', 'character varying(25)', 'not null'],
  ['phone_number', 'character varying(20)', ''],
  ['hire_date', 'date', 'not null'],
  ['job_id', 'character varying(10)', 'not null'],
  ['salary', 'numeric(8,2)', ''],
  ['commission_pct', 'numeric(2,2)', ''],
  ['manager_id', 'numeric(6,0)', ''],
  ['department_id', 'numeric(4,0)', ''],
  ['bonus', 'character varying(5)', ''],
], [7], { note: `salary’nin precision’ı 8, scale’i 2: en fazla 999999.99 olabilir. Nullable’da “not null” yazan kolonlar (mesela email) boş bırakılamaz.` })}
${term(`Length`, `Metin kolonunun uzunluğu`, `<p>Metin kolonlarında parantez içindeki sayı, girilebilecek en fazla karakter sayısıdır: first_name ${sqlcode('character varying(20)')} olduğu için en fazla 20 karakter alır.</p>`, {
  exam: `For a character data type, the length specifies the maximum number of characters permitted`,
})}
${term(`Precision and scale`, `Sayının basamakları`, `<p>Sayı tiplerinde parantez içindeki iki değerden precision toplam basamak sayısı, scale ise ondalık noktanın sağındaki basamak sayısıdır.</p>`, {
  star: true,
  exam: `Precision is the total number of digits, and Scale is the number of digits to the right of the decimal place`,
})}

${h2('NULL değerli satırlar')}
<p>INSERT’te her kolonu yazman gerekmez; NULL olabilen kolonları dışarıda bırakabilirsin. Değer isteyen her kolona bir değer verdiysen satır eklenir. EMAIL kolonu NOT NULL olduğu için bu INSERT hata verir:</p>
${sql(`INSERT INTO copy_employees
  (employee_id, first_name, last_name, phone_number, hire_date, job_id, salary)
VALUES
  (302, 'Grigorz', 'Polanski', '8586667641', '2017-06-15', 'IT_PROG', 4200);`)}
${note(`email yazılmadığı için NULL kalır ve NOT NULL kuralı bozulur. PostgreSQL bunu “null value in column "email" … violates not-null constraint” diye bildirir. Kopya tabloda NOT NULL olmadığı için bu hata sadece email’i NOT NULL olan tabloda çıkar.`)}
${term(`Inserting NULL`, `NULL eklemek`, `<p>Kolonu INSERT’te hiç yazmazsan NULL olabilen kolona kendiliğinden NULL girer; açıkça NULL vermek istersen VALUES listesine ${sqlcode('NULL')} yazarsın.</p>`, {
  star: true,
  exam: `To explicitly add a null value to a column that allows nulls, use the NULL keyword in the VALUES list`,
})}
${sql(`INSERT INTO copy_employees
  (employee_id, first_name, last_name, email, phone_number, hire_date, job_id, salary)
VALUES
  (302, 'Grigorz', 'Polanski', 'gpolanski', NULL, '2017-06-15', 'IT_PROG', 4200);`)}
${dbTable('copy_employees’e eklenen satır', ['employee_id', 'first_name', 'last_name', 'email', 'phone_number', 'hire_date', 'job_id', 'salary'], [['302', 'Grigorz', 'Polanski', 'gpolanski', NULLV, '2017-06-15', 'IT_PROG', '4200']])}
${mix(`Boş tırnak ('')`, `Boş tırnak ('') NULL değil, boş bir metindir; tarih kolonuna '' yazarsan “invalid input syntax for type date” hatası alırsın. Eksik değer için NULL yaz.`)}

${h2('Özel değerler')}
${term(`USER`, `Oturumdaki kullanıcı`, `<p>VALUES listesine özel değerler de yazabilirsin: USER o oturumdaki kullanıcının adını, CURRENT_DATE de bugünün tarihini girer.</p>`, {
  exam: `USER will insert the current session's username`,
})}
${sql(`INSERT INTO copy_employees
  (employee_id, first_name, last_name, email, phone_number, hire_date, job_id, salary)
VALUES
  (304, 'Test', USER, 't_user', 4159982010, CURRENT_DATE, 'ST_CLERK', 2500);`)}
<p>Bu satırın last_name’ine oturumdaki kullanıcının adı, hire_date’ine de bugünün tarihi girer.</p>

${h2('Tarih eklemek')}
<p>Tarihin varsayılan biçimi YYYY-MM-DD’dir. Tarihi başka bir biçimde göstermek için TO_CHAR kullanırsın:</p>
${sql(`SELECT first_name, TO_CHAR(hire_date, 'Month, fmdd, yyyy')
FROM employees
WHERE employee_id = 101;`)}
${dbTable('Sonuç', ['first_name', 'to_char'], [['Neena', 'September, 21, 1989']])}
${term(`TO_DATE`, `Metni tarihe çevirmek`, `<p>Tarihi varsayılan olmayan bir biçimde eklemek için TO_DATE ile metni tarihe çevirirsin.</p>`, {
  star: true,
  exam: `If we want to INSERT a row with a non-default format for a date column, we must use the TO_DATE function`,
})}
${sql(`INSERT INTO copy_employees
  (employee_id, first_name, last_name, email, phone_number, hire_date, job_id, salary)
VALUES
  (301, 'Katie', 'Hernandez', 'khernandez', '8586667641',
   TO_DATE('July 8, 2017', 'Month fmdd, yyyy'), 'MK_REP', 4200);`)}
<p>DATE kolonu sadece günü tutar; TO_DATE’e saat de verirsen saat atılır. Saati de saklamak istiyorsan kolonun tipi ${sqlcode('timestamp')} olmalı ve metni ${sqlcode('TO_TIMESTAMP')} ile çevirmelisin.</p>

${h2('Alt sorguyla satır kopyalamak')}
<p>Şimdiye kadarki her INSERT tek satır ekledi. 100 satırı kopyalamak için 100 ayrı INSERT yazmak çok zaman alırdı. Bunun yerine INSERT’in içine bir alt sorgu (subquery), yani başka bir SELECT yazarsın; alt sorgunun döndürdüğü bütün satırlar tabloya eklenir.</p>
${term(`INSERT with a subquery`, `Alt sorguyla eklemek`, `<p>Alt sorguyla eklerken VALUES yazılmaz, çünkü eklenecek değerler alt sorgunun döndürdükleridir; INSERT’teki kolonların sayısı ve veri tipleri alt sorgudakilerle aynı olmalıdır.</p>`, {
  star: true,
  exam: `The number of columns and their data types in the column list of the INSERT clause must match the number of columns and their data types in the subquery`,
})}
${sql(`INSERT INTO sales_reps (id, name, salary, commission_pct)
  SELECT employee_id, last_name, salary, commission_pct
  FROM employees
  WHERE job_id LIKE '%REP%';`)}
<p>Bu sorgu, önceden oluşturulmuş sales_reps tablosuna job_id’sinde REP geçen çalışanları kopyalar. Bütün satırları ve bütün kolonları kopyalamak istersen yazım daha da kısalır; ama bu sadece iki tablonun kolon sayısı, veri tipleri ve kolon sırası aynıysa çalışır:</p>
${sql(`INSERT INTO sales_reps
  SELECT *
  FROM employees;`)}
`,
    },

    // -------------------------------------------------------------- SQL 12-2
    {
      id: 'sql-12-2',
      label: 'SQL 12-2',
      title: 'UPDATE ve DELETE',
      en: 'Updating Column Values and Deleting Rows',
      html: `
${h2('UPDATE')}
<p>Veritabanında, hayatta olduğu gibi, değişmeyen tek şey değişimdir. Veriyi güncellemek, eklemek, silmek ve yönetmek veritabanı yöneticisinin (DBA) işidir; bu derste kendi şemanın DBA’i sen olacaksın. Bütün DML işlemlerini sadece copy_ tablolarında yap.</p>
${term(`UPDATE`, `Var olan satırları değiştirmek`, `<p>UPDATE tablodaki var olan satırları değiştirir; dört şey ister: tablonun adı, değişecek kolon(lar), her kolonun yeni değeri ve hangi satırların değişeceğini söyleyen koşul.</p>`, {
  star: true,
  exam: `The UPDATE statement is used to modify existing rows in a table`,
})}
${sql(`UPDATE copy_employees
SET phone_number = '123456'
WHERE employee_id = 303;`)}
${dbTable('copy_employees', ['employee_id', 'first_name', 'last_name', 'phone_number'], [['303', 'Angelina', 'Wright', '123456']], [0])}
<p>Bir UPDATE’te birden fazla kolonu ve birden fazla satırı değiştirebilirsin; kolonları virgülle ayırırsın:</p>
${sql(`UPDATE copy_employees
SET phone_number = '654321', last_name = 'Jones'
WHERE employee_id >= 303;`)}
${dbTable('copy_employees', ['employee_id', 'first_name', 'last_name', 'phone_number'], [['303', 'Angelina', 'Jones', '654321'], ['304', 'Test', 'Jones', '654321']], [0, 1])}
${term(`UPDATE without WHERE`, `WHERE’siz UPDATE`, `<p>WHERE’i unutursan tablodaki <b>bütün</b> satırlar değişir.</p>`, {
  star: true,
  exam: `If the WHERE clause is omitted, every row in the table will be updated`,
})}
${sql(`UPDATE copy_employees
SET phone_number = '654321', last_name = 'Jones';`)}
${dbTable('copy_employees', ['employee_id', 'first_name', 'last_name', 'phone_number'], [['100', 'Steven', 'Jones', '654321'], ['101', 'Neena', 'Jones', '654321'], ['102', 'Lex', 'Jones', '654321'], ['...', '...', '...', '...']], [], {
  note: `Herkesin soyadı Jones oldu; muhtemelen istediğin bu değildi.`,
})}

${h2('Alt sorguyla güncellemek')}
${term(`UPDATE with a subquery`, `Yeni değeri alt sorgudan almak`, `<p>Kolonun yeni değeri, tek satır döndüren bir alt sorgunun sonucu olabilir; her zamanki gibi önce alt sorgu çalışır, sonra onun sonucu kullanılır.</p>`, {
  star: true,
  exam: `The new value for a column can be the result of a single-row subquery`,
})}
${sql(`UPDATE copy_employees
SET salary = (SELECT salary
              FROM copy_employees
              WHERE employee_id = 100)
WHERE employee_id = 101;`)}
${dbTable('copy_employees', ['employee_id', 'first_name', 'last_name', 'salary'], [['100', 'Steven', 'King', '24000'], ['101', 'Neena', 'Kochhar', '24000']], [1], {
  note: `Alt sorgu önce King’in maaşını (24000) buldu, sonra Kochhar’ın maaşı bu değer oldu.`,
})}
<p>Birden fazla kolonu güncellemek için her kolona ayrı bir alt sorgu yazabilirsin. Bu sorgu, 206 numaralı çalışanın maaşını ve işini 205 numaralınınkiyle aynı yapar:</p>
${sql(`UPDATE copy_employees
SET salary = (SELECT salary
              FROM copy_employees
              WHERE employee_id = 205),
    job_id = (SELECT job_id
              FROM copy_employees
              WHERE employee_id = 205)
WHERE employee_id = 206;`)}
${dbTable('copy_employees', ['employee_id', 'first_name', 'last_name', 'salary', 'job_id'], [['205', 'Shelley', 'Higgins', '12000', 'AC_MGR'], ['206', 'William', 'Gietz', '12000', 'AC_MGR']], [1])}
<p>Alt sorgu başka bir tablodan da okuyabilir; mesela copy_employees’i asıl employees tablosundaki bir değerle güncelleyebilirsin:</p>
${sql(`UPDATE copy_employees
SET salary = (SELECT salary
              FROM employees
              WHERE employee_id = 205)
WHERE employee_id = 202;`)}

${h2('Correlated subquery ile güncellemek')}
${term(`Correlated subquery UPDATE`, `Her satır için ayrı çalışan alt sorgu`, `<p>Alt sorgular tek başına çalışabilir ya da correlated olabilir; correlated alt sorgu, güncellenen her satır için ayrı çalışır ve o satırın değerini kullanır (aşağıda ${sqlcode('e.department_id')}).</p>`, {
  exam: `In a correlated subquery, you are updating a row in a table based on a select from that same table`,
})}
<p>Önce copy_employees’e bir department_name kolonu eklenir, sonra bu kolon departments tablosundaki adlarla doldurulur:</p>
${sql(`ALTER TABLE copy_employees
ADD department_name varchar(30);

UPDATE copy_employees e
SET department_name = (SELECT d.department_name
                       FROM departments d
                       WHERE e.department_id = d.department_id);`)}
${dbTable('copy_employees', ['last_name', 'department_id', 'department_name'], [['King', '90', 'Executive'], ['Kochhar', '90', 'Executive'], ['De Haan', '90', 'Executive'], ['Hunold', '60', 'IT'], ['...', '...', '...']], [], {
  note: `Her satırda alt sorgu o çalışanın department_id’sini kullanıp departmanın adını buldu.`,
})}
${mix('SET’te alias', `SET’teki kolonun önüne alias yazılmaz; ${sqlcode('SET e.department_name = …')} yazarsan “column "e" of relation "copy_employees" does not exist” hatası alırsın. Alias’ı alt sorguda kullanırsın.`)}

${h2('DELETE')}
${term(`DELETE`, `Satır silmek`, `<p>DELETE tablodaki var olan satırları siler; iki şey ister: tablonun adı ve hangi satırların silineceğini söyleyen koşul.</p>`, {
  star: true,
  exam: `The DELETE statement is used to remove existing rows in a table`,
})}
${sql(`DELETE FROM copy_employees
WHERE employee_id = 303;`)}
<p>Bu sorgu sadece 303 numaralı çalışanı siler. WHERE’i unutursan tablodaki <b>bütün</b> satırlar silinir.</p>
${term(`DELETE with a subquery`, `Alt sorguyla silmek`, `<p>DELETE’te de alt sorgu kullanabilirsin; mesela kapanan Shipping departmanının bütün çalışanlarını silmek için departmanın numarasını alt sorguyla bulursun.</p>`, {
  exam: `Subqueries can also be used in DELETE statements`,
})}
${sql(`DELETE FROM copy_employees
WHERE department_id =
  (SELECT department_id
   FROM departments
   WHERE department_name = 'Shipping');`)}
${note(`Shipping’de çalışan 5 kişi silindi.`)}
<p>Bu sorgu da 2’den az çalışanı yöneten yöneticilere bağlı çalışanları siler:</p>
${sql(`DELETE FROM copy_employees e
WHERE e.manager_id IN
  (SELECT d.manager_id
   FROM employees d
   GROUP BY d.manager_id
   HAVING COUNT(d.department_id) < 2);`)}

${h2('Kısıt hataları')}
${term(`Integrity constraint`, `Bütünlük kısıtı`, `<p>Integrity constraint’ler verinin belli kurallara uymasını sağlar; kuralı bozabilecek her DML komutunda kendiliğinden kontrol edilir ve kural bozulacaksa tablo değişmez, hata döner.</p>`, {
  star: true,
  exam: `If any rule would be broken, the table is not updated and an error is returned`,
})}
<p>employees’te last_name NOT NULL’dır ve 999 numaralı çalışan yoktur; alt sorgu NULL döndürdüğü için bu UPDATE NOT NULL kuralını bozar ve “null value in column "last_name" … violates not-null constraint” hatası verir:</p>
${sql(`UPDATE employees
SET last_name = (SELECT last_name
                 FROM employees
                 WHERE employee_id = 999)
WHERE employee_id = 101;`)}
<p>employees’teki department_id, departments’taki department_id’ye bağlı bir yabancı anahtardır; böylece her çalışan gerçekten var olan bir departmana ait olur. departments’ta 10 ve 20 var, 15 yok. Hangisi hata verir?</p>
${table(['Komut', 'Sonuç'], [
  [sqlcode('UPDATE employees SET department_id = 15 WHERE employee_id = 100;'), '<b>Hata verir</b>, çünkü 15 numaralı departman yok.'],
  [sqlcode('DELETE FROM departments WHERE department_id = 10;'), '10 numaralı departmanda çalışan varsa <b>hata verir</b>.'],
  [sqlcode('UPDATE employees SET department_id = 10 WHERE department_id = 20;'), '<b>Çalışır</b>, çünkü 10 numaralı departman var.'],
])}
<p>Kopya tablolarda kısıt hatası görmezsin, çünkü ${sqlcode('CREATE TABLE … AS (SELECT …)')} satırları kopyalar ama birincil anahtar, yabancı anahtar ve NOT NULL kısıtlarını kopyalamaz.</p>

${h2('SELECT … FOR UPDATE')}
${term(`FOR UPDATE`, `Satırları kilitlemek`, `<p>Normal bir SELECT satırları kilitlemez; FOR UPDATE eklersen sorgunun döndürdüğü bütün satırlar kilitlenir ve sen COMMIT ya da ROLLBACK yapana kadar başkası onları değiştiremez ya da silemez.</p>`, {
  star: true,
  exam: `The database will automatically issue exclusive row-level locks on all rows returned by your SELECT statement, which will be held until you issue a COMMIT or ROLLBACK command`,
})}
<p>Çoğu zaman kilitlerin az olması istenir, ama bazen üzerinde çalıştığın satırları başkasının değiştirmesini engellemek istersin. SELECT’te birden fazla tablo varsa bütün tabloların satırları kilitlenir:</p>
${sql(`SELECT e.employee_id, e.salary, d.department_name
FROM employees e JOIN departments d USING (department_id)
WHERE job_id = 'ST_CLERK' AND location_id = 1500
ORDER BY e.employee_id
FOR UPDATE;`)}
${dbTable('Sonuç', ['employee_id', 'salary', 'department_name'], [['141', '3500', 'Shipping'], ['142', '3100', 'Shipping'], ['143', '2600', 'Shipping'], ['144', '2500', 'Shipping']], [], {
  note: `Bu dört satır, sorguyu çalıştıran kullanıcı COMMIT ya da ROLLBACK yapana kadar kilitli kalır.`,
})}
`,
    },
  ],
});
