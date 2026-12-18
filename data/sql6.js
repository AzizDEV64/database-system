// SQL 6: tabloları birleştirmek (kaynak: inglizce/SQL/6-1.pdf … 6-4.pdf). 5. bölüm henüz yok; no: 14 ona ayrıldı.
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, sonuç tabloları gerçek PostgreSQL çıktısıyla karşılaştırıldı.
// 6-4'teki hierarchical query (START WITH, CONNECT BY PRIOR, LEVEL) sadece Oracle'da var. Kullanıcı "sadece kavram" dedi:
// kavramlar ve Oracle komutlarının ne işe yaradığı kısaca anlatılır, WITH RECURSIVE yazılmaz.
// sqlcode() sek.js'te, NULLV sql2.js'te tanımlı. no: 15 sadece sıralama ve test adresi (#/test/15) içindir.

SECTIONS.push({
  no: 15,
  label: 'SQL 6',
  title: 'Tabloları birleştirmek (JOIN)',
  en: 'Database Programming with SQL, Section 6',
  quizSub: 'SQL Section 6 quiz',
  desc: 'Birden fazla tablodaki veriyi tek sonuçta toplamayı öğreneceksin: NATURAL JOIN, CROSS JOIN, USING ve ON ile birleştirme, outer join’ler ve bir tabloyu kendisiyle birleştirmek.',
  lessons: [
    // -------------------------------------------------------------- SQL 6-1
    {
      id: 'sql-6-1',
      label: 'SQL 6-1',
      title: 'Cross join ve natural join',
      en: 'Cross Joins and Natural Joins',
      html: `
${h2('Neden birden fazla tablo?')}
<p>Şimdiye kadar her sorgu tek bir tablodan veri çekti. Oysa ilişkisel veritabanında veri ayrı tablolara bölünür: çalışanlar employees’te, departmanlar departments’ta durur. Bir çalışanın adını ve departmanının adını aynı raporda görmek için iki tabloyu <b>join</b> ile birleştirirsin.</p>
${term(`Join`, `Birleştirme`, `<p>Join, iki ya da daha fazla tablonun kolonlarını tek bir sonuçta birleştirir.</p>`, {
  exam: `Combines fields from 2 (or more) tables in a relational database`,
})}

${h2('ANSI ve SQL standartları')}
<p>Tabloları birleştirmek için iki yazım vardır: Oracle’a özel join’ler ve <b>ANSI/ISO SQL 99</b> standardına uyan join’ler. Bu bölümdeki bütün join’ler ANSI-99 yazımıdır ve PostgreSQL’de de aynen çalışır.</p>
${term(`ANSI`, `Amerikan Ulusal Standartlar Enstitüsü`, `<p>ANSI (American National Standards Institute), 1918’de kurulmuş, kâr amacı gütmeyen özel bir kuruluştur ve ABD’de gönüllü standartları yönetir.</p>`, {
  exam: `American National Standards Institute`,
})}
${term(`SQL standard`, `SQL’in standart olması`, `<p>SQL’i 1970’lerin ortasında IBM tasarladı; 1980’lerin başında yaygınlaştı ve 1986’da ANSI onu kabul edince sektörün standart dili oldu.</p>`, {
  star: true,
  exam: `Became an industry standard in 1986 when it was adopted by ANSI`,
  more: `<p>SQL, ilişkisel veritabanı yönetim sistemlerinin (RDBMS) standart dilidir.</p>`,
})}
<p>Şimdiye kadar üç ANSI standardı çıktı; her biri öncekinin üstüne kurulur ve önerildiği yılın adını taşır: <b>ANSI-86</b>, <b>ANSI-92</b> ve <b>ANSI-99</b>.</p>

${h2('NATURAL JOIN')}
${term(`Natural join`, `Doğal birleştirme`, `<p>NATURAL JOIN, iki tabloda <b>adı aynı olan bütün kolonlara</b> bakar ve bu kolonların hepsinde değeri eşit olan satırları birleştirir.</p>`, {
  star: true,
  exam: `Based on all columns in two tables that have the same name; selects rows that have equal values in all matched columns`,
})}
<p>Birleştirilecek kolonu yazmazsın, ama iki tablodaki kolonların hem <b>adı</b> hem <b>veri tipi</b> aynı olmalıdır. employees ile jobs tablosunun ikisinde de job_id kolonu var:</p>
${sql(`SELECT first_name, last_name, job_id, job_title
FROM employees NATURAL JOIN jobs
WHERE department_id > 80;`)}
${dbTable('Sonuç', ['first_name', 'last_name', 'job_id', 'job_title'], [
  ['Steven', 'King', 'AD_PRES', 'President'],
  ['Neena', 'Kochhar', 'AD_VP', 'Administration Vice President'],
  ['Lex', 'De Haan', 'AD_VP', 'Administration Vice President'],
  ['Shelley', 'Higgins', 'AC_MGR', 'Accounting Manager'],
  ['William', 'Gietz', 'AC_ACCOUNT', 'Public Accountant'],
], [], { note: `Ad ve soyad employees’ten, job_title ise jobs’tan geliyor. İki tablo job_id üzerinden eşleşti; WHERE de satırları ayrıca sınırladı.` })}
<p>Birleştirmeyi sağlayan kolonun SELECT’te olması gerekmez. departments ile locations, location_id üzerinden birleşir:</p>
${sql(`SELECT department_name, city
FROM departments NATURAL JOIN locations;`)}
${dbTable('Sonuç', ['department_name', 'city'], [['Marketing', 'Toronto'], ['Sales', 'Oxford'], ['IT', 'Southlake'], ['Shipping', 'South San Francisco'], ['Administration', 'Seattle'], ['...', '...']], [], {
  note: `location_id sonuçta görünmüyor, ama eşleştirme onunla yapıldı.`,
})}

${h2('CROSS JOIN')}
${term(`Cross join`, `Çapraz birleştirme`, `<p>CROSS JOIN, bir tablodaki her satırı öbür tablodaki her satırla eşleştirir, yani bütün olası birleşimleri verir.</p>`, {
  star: true,
  exam: `Joins each row in one table to every row in the other table`,
  more: `<p>Birbiriyle mantıksal ilgisi olmayan verileri bir araya getirir. Veritabanının performansını ölçmek için büyük deneme verisi üretirken işe yarar.</p>`,
})}
<p>Sonuç çok büyük olabilir: satır sayısı iki tablonun satır sayılarının çarpımıdır. 20 satırlık employees ile 8 satırlık departments’ı birleştirirsen 20 × 8 = <b>160</b> satır gelir.</p>
${sql(`SELECT last_name, department_name
FROM employees CROSS JOIN departments;`)}
${dbTable('Sonuç', ['last_name', 'department_name'], [['Abel', 'Administration'], ['Davies', 'Administration'], ['De Haan', 'Administration'], ['...', '...']], [], {
  note: `Her çalışan her departmanla bir kez eşleşiyor; Abel, Administration’da çalışmasa da bu satır geliyor.`,
})}
`,
    },

    // -------------------------------------------------------------- SQL 6-2
    {
      id: 'sql-6-2',
      label: 'SQL 6-2',
      title: 'USING ve ON ile birleştirme',
      en: 'Join Clauses',
      html: `
${h2('USING')}
${term(`USING clause`, `USING ile birleştirme`, `<p>USING, hangi kolonla birleştirileceğini kendin söylediğin join’dir; adı aynı ama veri tipi farklı kolonlar yüzünden NATURAL JOIN hata verdiğinde bunu kullanırsın.</p>`, {
  star: true,
  exam: `Specifies the columns that should be used for the join`,
  more: `<p>Kolonların tipi aynı olsa bile USING’i NATURAL JOIN’e tercih edebilirsin, çünkü hangi kolonla birleştirdiğin açıkça görünür.</p>`,
})}
${sql(`SELECT first_name, last_name, department_id, department_name
FROM employees JOIN departments USING (department_id);`)}
${dbTable('Sonuç', ['first_name', 'last_name', 'department_id', 'department_name'], [['Jennifer', 'Whalen', '10', 'Administration'], ['Michael', 'Hartstein', '20', 'Marketing'], ['Pat', 'Fay', '20', 'Marketing'], ['...', '...', '...', '...']], [], {
  note: `İki tablo sadece department_id üzerinden eşleşti.`,
})}
<p>USING’e WHERE de ekleyebilirsin:</p>
${sql(`SELECT first_name, last_name, department_id, department_name
FROM employees JOIN departments USING (department_id)
WHERE last_name = 'Higgins';`)}
${dbTable('Sonuç', ['first_name', 'last_name', 'department_id', 'department_name'], [['Shelley', 'Higgins', '110', 'Accounting']], [], {
  note: `Birleşen satırlardan sadece Higgins kaldı.`,
})}
${mix('USING’deki kolonun önüne tablo adı', `USING’de yazdığın kolonun önüne tablo adı ya da alias koymamalısın; ${sqlcode('employees.department_id')} değil, sadece ${sqlcode('department_id')} yazarsın. Oracle’da bu hata verir. PostgreSQL hata vermez, ama kural aynıdır.`)}

${h2('ON')}
${term(`ON clause`, `ON ile birleştirme`, `<p>ON, birleştirme koşulunu kendin yazdığın join’dir; birleştirilecek kolonların adı farklıysa ya da koşulda =’ten başka bir operatör (&lt;, &gt;, BETWEEN) varsa USING işe yaramaz, ON kullanırsın.</p>`, {
  star: true,
  exam: `Required when the common columns have different names in the two tables`,
})}
${sql(`SELECT last_name, job_title
FROM employees e JOIN jobs j
  ON (e.job_id = j.job_id);`)}
${dbTable('Sonuç', ['last_name', 'job_title'], [['King', 'President'], ['Kochhar', 'Administration Vice President'], ['De Haan', 'Administration Vice President'], ['...', '...']], [], {
  note: `e employees’in, j de jobs’un alias’ı. Koşul, iki tablodaki job_id’nin eşit olmasını istiyor.`,
})}
${term(`Qualifier`, `Kolonun hangi tablodan geldiğini belirtmek`, `<p>ON’da iki tabloda adı aynı olan bir kolonu kullanırsan önüne tablo adını ya da alias’ını yazmak zorundasın; yoksa veritabanı hangisini kastettiğini bilemez ve hata verir.</p>`, {
  star: true,
  exam: `When using an ON clause on columns with the same name in both tables, you need to add a qualifier (either the table name or alias)`,
  more: `<p>${sqlcode('e.job_id = j.job_id')} yerine ${sqlcode('employees.job_id = jobs.job_id')} de yazabilirsin. Önüne bir şey yazmadan ${sqlcode('job_id = job_id')} yazarsan PostgreSQL “column reference "job_id" is ambiguous” hatası verir.</p>`,
})}
<p>ON’a da WHERE ekleyebilirsin:</p>
${sql(`SELECT last_name, job_title
FROM employees e JOIN jobs j ON (e.job_id = j.job_id)
WHERE last_name LIKE 'H%';`)}
${dbTable('Sonuç', ['last_name', 'job_title'], [['Higgins', 'Accounting Manager'], ['Hunold', 'Programmer'], ['Hartstein', 'Marketing Manager']], [], {
  note: `Sadece soyadı H ile başlayan çalışanlar kaldı.`,
})}

${h2('Eşitlik olmayan koşulla birleştirme')}
<p>job_grades tablosu her maaş derecesinin (grade_level) en düşük ve en yüksek maaşını tutar. employees ile ortak bir kolonu yoktur, ama maaşın hangi aralığa düştüğüne bakarak iki tabloyu ON ile birleştirebilirsin:</p>
${dbTable('job_grades', ['grade_level', 'lowest_sal', 'highest_sal'], [['A', '1000', '2999'], ['B', '3000', '5999'], ['C', '6000', '9999'], ['D', '10000', '14999'], ['E', '15000', '24999'], ['F', '25000', '40000']])}
${sql(`SELECT last_name, salary, grade_level, lowest_sal, highest_sal
FROM employees JOIN job_grades
  ON (salary BETWEEN lowest_sal AND highest_sal);`)}
${dbTable('Sonuç', ['last_name', 'salary', 'grade_level', 'lowest_sal', 'highest_sal'], [
  ['Vargas', '2500', 'A', '1000', '2999'], ['Matos', '2600', 'A', '1000', '2999'], ['Davies', '3100', 'B', '3000', '5999'], ['Rajs', '3500', 'B', '3000', '5999'], ['...', '...', '...', '...', '...'],
], [], { note: `Vargas’ın 2500’lük maaşı 1000 ile 2999 arasında olduğu için A derecesiyle eşleşti.` })}

${h2('Üç tabloyu birleştirmek')}
<p>USING ve ON ile üç ya da daha fazla tabloyu da birleştirebilirsin. Çalışanı, departmanını ve departmanın bulunduğu şehri tek raporda görmek için:</p>
${sql(`SELECT last_name, department_name AS "Department", city
FROM employees JOIN departments USING (department_id)
  JOIN locations USING (location_id);`)}
${dbTable('Sonuç', ['last_name', 'Department', 'city'], [['Hartstein', 'Marketing', 'Toronto'], ['Fay', 'Marketing', 'Toronto'], ['Zlotkey', 'Sales', 'Oxford'], ['Hunold', 'IT', 'Southlake'], ['...', '...', '...']], [], {
  note: `employees, departments’a department_id ile; departments da locations’a location_id ile bağlandı.`,
})}
${table(['Hangisi?', 'Ne zaman?'], [
  ['<b>NATURAL JOIN</b>', 'Aynı adlı bütün kolonlar aynı tipteyse ve hepsiyle birleştirmek istiyorsan'],
  ['<b>JOIN … USING</b>', 'Aynı adlı kolonlardan sadece birini (ya da birkaçını) seçmek istiyorsan'],
  ['<b>JOIN … ON</b>', 'Kolonların adı farklıysa ya da koşulda =’ten başka bir operatör varsa'],
])}
`,
    },

    // -------------------------------------------------------------- SQL 6-3
    {
      id: 'sql-6-3',
      label: 'SQL 6-3',
      title: 'Inner join ve outer join',
      en: 'Inner versus Outer Joins',
      html: `
${h2('Eşleşmeyen satırlar ne olur?')}
${term(`Inner join`, `İç birleştirme`, `<p>Inner join, sadece birleştirme koşulunu sağlayan, yani iki tabloda da eşi olan satırları getirir; NATURAL JOIN, JOIN USING ve JOIN ON birer inner join’dir.</p>`, {
  star: true,
  exam: `A join of two or more tables that returns only the matched rows`,
})}
${term(`Outer join`, `Dış birleştirme`, `<p>Outer join, eşleşen satırların yanında eşi olmayan satırları da getirir.</p>`, {
  star: true,
  exam: `Returns the unmatched rows as well as the matched rows`,
})}
<p>Outer join’lerin adındaki LEFT, RIGHT ve FULL, FROM’da yazdığın tabloların sırasına göre verilir: LEFT OUTER JOIN’in solundaki tablo “sol tablo”, sağındaki “sağ tablo”dur.</p>

${h2('LEFT ve RIGHT OUTER JOIN')}
${term(`LEFT OUTER JOIN`, `Soldakilerin hepsi`, `<p>LEFT OUTER JOIN, soldaki tablonun bütün satırlarını getirir; sağda eşi olmayanların sağ taraftaki kolonları NULL olur.</p>`, {
  star: true,
  exam: `Returns all rows from the left table, matched or not`,
})}
${sql(`SELECT e.last_name, d.department_id, d.department_name
FROM employees e LEFT OUTER JOIN departments d
  ON (e.department_id = d.department_id);`)}
${dbTable('Sonuç', ['last_name', 'department_id', 'department_name'], [['Whalen', '10', 'Administration'], ['Fay', '20', 'Marketing'], ['...', '...', '...'], ['Higgins', '110', 'Accounting'], ['Grant', NULLV, NULLV]], [4], {
  note: `Grant’ın departmanı yok. Inner join’de hiç gelmezdi; LEFT OUTER JOIN’de geldi, departman kolonları da NULL oldu.`,
})}
${term(`RIGHT OUTER JOIN`, `Sağdakilerin hepsi`, `<p>RIGHT OUTER JOIN, sağdaki tablonun bütün satırlarını getirir; solda eşi olmayanların sol taraftaki kolonları NULL olur.</p>`, {
  star: true,
  exam: `Returns all rows from the right table, matched or not`,
})}
${sql(`SELECT e.last_name, d.department_id, d.department_name
FROM employees e RIGHT OUTER JOIN departments d
  ON (e.department_id = d.department_id);`)}
${dbTable('Sonuç', ['last_name', 'department_id', 'department_name'], [['Whalen', '10', 'Administration'], ['Hartstein', '20', 'Marketing'], ['...', '...', '...'], ['Gietz', '110', 'Accounting'], [NULLV, '190', 'Contracting']], [4], {
  note: `Contracting departmanında hiç çalışan yok, ama sağ tablo departments olduğu için yine geldi. Bu kez Grant gelmedi.`,
})}

${h2('FULL OUTER JOIN')}
${term(`FULL OUTER JOIN`, `İki taraftakilerin hepsi`, `<p>FULL OUTER JOIN, iki tablonun da bütün satırlarını getirir: LEFT ve RIGHT OUTER JOIN’in sonuçlarını, aynı satırı iki kez yazmadan birleştirir.</p>`, {
  star: true,
  exam: `Retrieves all matching rows and all unmatched rows from both tables`,
})}
${sql(`SELECT e.last_name, d.department_id, d.department_name
FROM employees e FULL OUTER JOIN departments d
  ON (e.department_id = d.department_id);`)}
${dbTable('Sonuç', ['last_name', 'department_id', 'department_name'], [['King', '90', 'Executive'], ['...', '...', '...'], ['Grant', NULLV, NULLV], ['...', '...', '...'], [NULLV, '190', 'Contracting']], [2, 4], {
  note: `Hem departmanı olmayan Grant hem de çalışanı olmayan Contracting sonuçta var.`,
})}

${h2('Bir örnek')}
<p>Çalışanları, şimdiki işlerini ve daha önce yaptıkları işleri listelemek istiyorsun. Eski işler job_history tablosunda duruyor. Daha önce başka iş yapmamış çalışanlar da listede kalsın diye LEFT OUTER JOIN kullanırsın:</p>
${sql(`SELECT last_name, e.job_id AS "Job", jh.job_id AS "Old job", end_date
FROM employees e LEFT OUTER JOIN job_history jh
  ON (e.employee_id = jh.employee_id);`)}
${dbTable('Sonuç', ['last_name', 'Job', 'Old job', 'end_date'], [
  ['King', 'AD_PRES', NULLV, NULLV], ['Kochhar', 'AD_VP', 'AC_MGR', '1997-03-15'], ['Kochhar', 'AD_VP', 'AC_ACCOUNT', '1993-10-27'], ['De Haan', 'AD_VP', 'IT_PROG', '1998-07-24'], ['...', '...', '...', '...'],
], [], { note: `Kochhar’ın iki eski işi olduğu için iki satırı var. King’in eski işi yok, ama sol tabloda olduğu için yine de geldi.` })}
`,
    },

    // -------------------------------------------------------------- SQL 6-4
    {
      id: 'sql-6-4',
      label: 'SQL 6-4',
      title: 'Self-join ve hiyerarşik sorgular',
      en: 'Self-Joins and Hierarchical Queries',
      html: `
${h2('Bir tabloyu kendisiyle birleştirmek')}
<p>Veri modellemede bir entity’nin kendisiyle ilişkisi olabildiğini görmüştün: bir çalışan aynı zamanda başka çalışanların yöneticisidir. Buna recursive ya da “pig’s ear” (domuz kulağı) ilişki denir. employees tablosunda bu, her çalışanın manager_id’sinin yöneticisinin employee_id’sini göstermesiyle tutulur.</p>
${term(`Self-join`, `Tabloyu kendisiyle birleştirmek`, `<p>Self-join, bir tabloyu iki ayrı tabloymuş gibi kendisiyle birleştirir; bunun için tabloya iki farklı alias verirsin.</p>`, {
  star: true,
  exam: `Used to join a table to itself as if it was two tables`,
  more: `<p>Alias’ları, o kopyanın verideki rolünü anlatacak şekilde seç; burada worker (çalışan) ve manager (yönetici).</p>`,
})}
${sql(`SELECT worker.last_name, worker.manager_id,
  manager.last_name AS "Manager name"
FROM employees worker JOIN employees manager
  ON (worker.manager_id = manager.employee_id);`)}
${dbTable('Sonuç', ['last_name', 'manager_id', 'Manager name'], [['Kochhar', '100', 'King'], ['De Haan', '100', 'King'], ['Zlotkey', '100', 'King'], ['Whalen', '101', 'Kochhar'], ['Hunold', '102', 'De Haan'], ['...', '...', '...']], [], {
  note: `İlk iki kolon worker kopyasından, Manager name ise manager kopyasından geliyor. Koşul: çalışanın manager_id’si yöneticinin employee_id’sine eşit.`,
})}
<p>Sonucu cümle gibi de yazabilirsin:</p>
${sql(`SELECT worker.last_name || ' works for ' || manager.last_name
  AS "Works for"
FROM employees worker JOIN employees manager
  ON (worker.manager_id = manager.employee_id);`)}
${dbTable('Sonuç', ['Works for'], [['Kochhar works for King'], ['De Haan works for King'], ['Hunold works for De Haan'], ['...']], [], {
  note: `King hiç gelmiyor, çünkü manager_id’si NULL ve eşleşeceği bir yönetici yok.`,
})}

${h2('Hiyerarşik sorgular')}
${mix('Hiyerarşik sorgular ve PostgreSQL', `Bu kısımdaki <b>START WITH</b>, <b>CONNECT BY PRIOR</b> ve <b>LEVEL</b> sadece Oracle’da vardır, PostgreSQL’de çalışmaz. Kavramları ve bu komutların ne işe yaradığını bilmen yeterli.`)}
${term(`Hierarchical query`, `Hiyerarşik sorgu`, `<p>Self-join her çalışanın sadece doğrudan yöneticisini gösterir; hiyerarşik sorgu ise o yöneticinin de kime bağlı olduğunu, onun da kime bağlı olduğunu adım adım izleyip şirketin organizasyon şemasını çıkarır.</p>`, {
  star: true,
  exam: `A method of reporting the branches of a tree in a specific order`,
})}
${term(`Tree walking`, `Ağaçta gezinmek`, `<p>İlişkisel veritabanı kayıtları hiyerarşik olarak saklamaz; tek bir tablonun satırları arasında hiyerarşik bir ilişki varsa, ağacı adım adım kurma işine tree walking denir.</p>`, {
  star: true,
  exam: `Enables the hierarchy to be constructed`,
  more: `<p>Aile ağaçları, hayvan yetiştiriciliği, şirket yönetimi ve ürünlerin parça parça montajı bu tür ağaçlara örnektir.</p>`,
})}
${term(`Tree structure, root, branches`, `Ağaç yapısı, kök, dallar`, `<p>Bir aile ağacı gibi düşün: en üstteki kişi kök (root) olur, ona bağlı olanlar dallardır (branches) ve her dalın kendi dalları olabilir.</p>`, {
  exam: `Branches can have their own branches`,
})}
<p>Oracle’daki üç anahtar kelime şu işleri yapar:</p>
${table(['Oracle’da', 'Ne yapar?'], [
  ['<b>START WITH</b>', 'Ağacın kökü olacak satırı seçer, mesela King.'],
  ['<b>CONNECT BY PRIOR</b>', 'Satırların birbirine nasıl bağlanacağını söyler: bir satırın employee_id’si, altındakilerin manager_id’sidir.'],
  ['<b>LEVEL</b>', 'Satırın kökten kaç adım aşağıda olduğunu verir: kök 1, bir alttakiler 2, onların altı 3. Gerçekte var olmayan bir kolon (pseudo-column) olarak çalışır.'],
])}
<p>LEVEL’a göre her satırı biraz daha içeri kaydırınca organizasyon şeması ortaya çıkar. Burada her seviye iki alt çizgiyle içeri kaydırıldı:</p>
${dbTable('Oracle’da hazırlanan rapor', ['Org_Chart'], [['King'], ['__Kochhar'], ['____Whalen'], ['____Higgins'], ['______Gietz'], ['__De Haan'], ['____Hunold'], ['______Ernst'], ['...']], [], {
  note: `King kök; Kochhar ve De Haan ona bağlı. Gietz, Higgins’e; Higgins de Kochhar’a bağlı olduğu için Gietz üç seviye içeride.`,
})}
${term(`Top down / bottom up`, `Yukarıdan aşağı, aşağıdan yukarı`, `<p>Ağacı kökten başlayıp aşağı doğru dolaşabilirsin; en alttaki bir çalışandan, mesela Grant’ten başlayıp yukarı doğru da çıkabilirsin: Grant, Zlotkey, King.</p>`, {
  exam: `Bottom up: move the keyword PRIOR to after the equals sign`,
})}
${term(`Pruning`, `Dal budamak`, `<p>Ağaçtan bir satırı çıkarabilirsin: koşulu WHERE’e yazarsan sadece o satır çıkar, birleştirme koşuluna (CONNECT BY) yazarsan o satır altındaki bütün dalla birlikte çıkar.</p>`, {
  star: true,
  exam: `If the WHERE clause is used, only the row named in the statement is excluded; if the CONNECT BY PRIOR clause is used, the entire branch is excluded`,
})}
<p>Mesela Higgins’i WHERE ile çıkarırsan Gietz listede kalır ve sanki doğrudan Kochhar’a bağlıymış gibi görünür. CONNECT BY ile çıkarırsan Higgins ile birlikte Gietz de gider.</p>
`,
    },
  ],
});
