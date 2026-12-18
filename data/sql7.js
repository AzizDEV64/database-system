// SQL 7: virgülle join yazımı (kaynak: inglizce/SQL/7-1.pdf, 7-2.pdf; slaytlar bunu "Oracle proprietary join" diye anlatır).
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, sonuç tabloları gerçek PostgreSQL çıktısıyla karşılaştırıldı.
// Kullanıcı "Oracle hiç olmayacak" dedi: virgülle yazılan join PostgreSQL'de çalıştığı için kalır, Oracle'ın adı geçmez;
// 7-2'deki (+) işaretli outer join sadece Oracle'da olduğu için çıkarıldı.
// sqlcode() sek.js'te tanımlı. no: 16 sadece sıralama ve test adresi (#/test/16) içindir.

SECTIONS.push({
  no: 16,
  label: 'SQL 7',
  title: 'WHERE ile birleştirme',
  en: 'Database Programming with SQL, Section 7',
  quizSub: 'SQL Section 7 quiz',
  desc: 'Tabloları FROM’da virgülle yazıp birleştirme koşulunu WHERE’e koymayı öğreneceksin: equijoin, Cartesian product ve nonequijoin.',
  lessons: [
    // -------------------------------------------------------------- SQL 7-1
    {
      id: 'sql-7-1',
      label: 'SQL 7-1',
      title: 'Equijoin ve Cartesian product',
      en: 'Equijoin and Cartesian Product',
      html: `
${h2('JOIN yazmadan birleştirmek')}
<p>SQL 6’da tabloları JOIN ile birleştirdin. Aynı işi JOIN yazmadan da yapabilirsin: tabloları FROM’da virgülle ayırır, birleştirme koşulunu WHERE’e yazarsın.</p>
<p>Bu yazımdaki her join’in JOIN’li bir karşılığı vardır:</p>
${table(['Virgüllü yazımda', 'JOIN’li karşılığı'], [
  ['<b>Cartesian product</b>', 'CROSS JOIN'],
  ['<b>Equijoin</b>', 'NATURAL JOIN, JOIN USING, JOIN ON (koşul = ise)'],
  ['<b>Nonequijoin</b>', 'JOIN ON (koşul = dışında bir şeyse)'],
])}

${h2('Temel yazım')}
${sql(`SELECT table1.column, table2.column
FROM table1, table2
WHERE table1.column1 = table2.column2;`)}
${term(`Join condition`, `Birleştirme koşulu`, `<p>Join condition, WHERE’de iki tablonun satırlarının nasıl eşleşeceğini söyleyen koşuldur, mesela ${sqlcode('employees.job_id = jobs.job_id')}.</p>`, {
  star: true,
  exam: `The WHERE clause specifies how the tables are to be joined`,
})}
${term(`Qualifying columns`, `Kolonun önüne tablo adını yazmak`, `<p>Kolonu ${sqlcode('tablename.columnname')} biçiminde, önüne tablo adını koyarak yazmaya qualifying your columns denir; iki tabloda adı aynı olan bir kolonda bunu yapmak zorundasın.</p>`, {
  star: true,
  exam: `When the same column name appears in both tables, the column name must be prefaced with the name of the table`,
  more: `<p>Sınıfta soyadı Jackson olan iki öğrenci varsa öğretmen hangisini kastettiğini adını da söyleyerek belirtir. Tablo adı da kolon için aynı işi görür. Adı tek bir tabloda geçen kolonlarda zorunlu değildir, ama sorguyu okumayı kolaylaştırdığı ve veritabanının işini hızlandırdığı için iyi bir alışkanlıktır.</p>`,
})}

${h2('Equijoin')}
${term(`Equijoin`, `Eşitlikle birleştirme`, `<p>Equijoin, birleştirme koşulunda = kullanır ve belirtilen kolonlarda değeri aynı olan satırları birleştirir; JOIN’li yazımdaki karşılığı NATURAL JOIN, JOIN USING ya da = ile yazılan JOIN ON’dur.</p>`, {
  star: true,
  exam: `Sometimes called a "simple" or "inner" join; combines rows that have the same values for the specified columns`,
})}
<p>Bir equijoin yazarken üç soruyu cevaplarsın:</p>
${table(['Soru', 'Nerede?', 'Ne yazarsın?'], [
  ['<b>What?</b>', 'SELECT', 'Gösterilecek kolonlar'],
  ['<b>Where?</b>', 'FROM', 'Kullanılacak tablolar, virgülle ayrılarak'],
  ['<b>How?</b>', 'WHERE', 'Tabloların nasıl birleşeceği'],
])}
${sql(`SELECT employees.last_name, employees.job_id, jobs.job_title
FROM employees, jobs
WHERE employees.job_id = jobs.job_id;`)}
${dbTable('Sonuç', ['last_name', 'job_id', 'job_title'], [['King', 'AD_PRES', 'President'], ['Kochhar', 'AD_VP', 'Administration Vice President'], ['De Haan', 'AD_VP', 'Administration Vice President'], ['Whalen', 'AD_ASST', 'Administration Assistant'], ['Higgins', 'AC_MGR', 'Accounting Manager'], ['...', '...', '...']], [], {
  note: `Her çalışanın job_id’si jobs tablosundaki aynı job_id’yle eşleşti; job_title oradan geldi.`,
})}
<p>Birleştirmeyi sağlayan kolonun SELECT’te olması gerekmez:</p>
${sql(`SELECT employees.last_name, departments.department_name
FROM employees, departments
WHERE employees.department_id = departments.department_id;`)}
${dbTable('Sonuç', ['last_name', 'department_name'], [['Whalen', 'Administration'], ['Hartstein', 'Marketing'], ['Fay', 'Marketing'], ['Mourgos', 'Shipping'], ['...', '...']], [], {
  note: `department_id sonuçta görünmüyor, ama eşleştirme onunla yapıldı.`,
})}

${h2('Tablo alias’ları')}
${term(`Table alias`, `Tabloya kısa ad vermek`, `<p>Table alias, tabloya sorgu içinde verdiğin kısa addır; FROM’da tablo adının hemen arkasına yazılır, mesela ${sqlcode('employees e')}.</p>`, {
  star: true,
  exam: `A table alias is similar to a column alias; it renames an object within a statement`,
  more: `<p>Uzun tablo ve kolon adlarını tekrar tekrar yazmak yorucudur; alias sorguyu kısaltır ve farklı tablolarda adı aynı olan kolonları ayırmanı sağlar.</p>`,
})}
${sql(`SELECT last_name, e.job_id, job_title
FROM employees e, jobs j
WHERE e.job_id = j.job_id
  AND department_id = 80;`)}
${dbTable('Sonuç', ['last_name', 'job_id', 'job_title'], [['Zlotkey', 'SA_MAN', 'Sales Manager'], ['Abel', 'SA_REP', 'Sales Representative'], ['Taylor', 'SA_REP', 'Sales Representative']], [], {
  note: `job_id iki tabloda da olduğu için başına e. yazıldı. last_name, job_title ve department_id tek tabloda geçtiği için önlerine bir şey yazmak gerekmedi.`,
})}
<p>Bir tabloya FROM’da alias verdiysen sorgunun her yerinde o alias’ı kullanmak zorundasın. Tablonun kendi adını yazarsan sorgu hata verir:</p>
${sql(`SELECT last_name, employees.job_id, job_title
FROM employees e, jobs j
WHERE e.job_id = j.job_id
  AND department_id = 80;`)}
${note(`employees’e e adı verildiği için ${sqlcode('employees.job_id')} hata verir. PostgreSQL bunu “invalid reference to FROM-clause entry for table "employees"” diye bildirir.`)}

${h2('Cartesian product')}
${term(`Cartesian product`, `Kartezyen çarpım`, `<p>WHERE’de birleştirme koşulu yoksa ya da koşul yanlışsa, bir tablonun her satırı öbür tablonun her satırıyla eşleşir; buna Cartesian product denir ve JOIN’li yazımdaki karşılığı CROSS JOIN’dir.</p>`, {
  star: true,
  exam: `To avoid a Cartesian product, always include a valid join condition in a WHERE clause`,
})}
${sql(`SELECT employees.last_name, departments.department_name
FROM employees, departments;`)}
${dbTable('Sonuç', ['last_name', 'department_name'], [['Abel', 'Administration'], ['Davies', 'Administration'], ['De Haan', 'Administration'], ['Ernst', 'Administration'], ['...', '...']], [], {
  note: `Koşul unutulduğu için her çalışan her departmanla eşleşti: 20 × 8 = 160 satır geldi.`,
})}

${h2('Satırları sınırlamak')}
<p>Tek tablolu sorgulardaki gibi, birleştirme koşulunun yanına AND ile başka koşullar da ekleyebilirsin:</p>
${sql(`SELECT employees.last_name, employees.job_id, jobs.job_title
FROM employees, jobs
WHERE employees.job_id = jobs.job_id
  AND employees.department_id = 80;`)}
${dbTable('Sonuç', ['last_name', 'job_id', 'job_title'], [['Zlotkey', 'SA_MAN', 'Sales Manager'], ['Abel', 'SA_REP', 'Sales Representative'], ['Taylor', 'SA_REP', 'Sales Representative']], [], {
  note: `İlk koşul tabloları birleştirdi, AND’den sonraki koşul da sadece 80 numaralı departmanı bıraktı.`,
})}

${h2('Üç tabloyu birleştirmek')}
<p>Üç adayı birbirine bağlamak için iki köprü gerekir. Üç tabloyu birleştirmek için de WHERE’e AND ile ikinci bir birleştirme koşulu eklersin. Çalışanları ve departmanlarının bulunduğu şehri listelemek için employees, departments ve locations’ı birleştirirsin:</p>
${sql(`SELECT last_name, city
FROM employees e, departments d, locations l
WHERE e.department_id = d.department_id
  AND d.location_id = l.location_id;`)}
${dbTable('Sonuç', ['last_name', 'city'], [['Hartstein', 'Toronto'], ['Fay', 'Toronto'], ['Zlotkey', 'Oxford'], ['Abel', 'Oxford'], ['...', '...']], [], {
  note: `employees, departments’a department_id ile; departments da locations’a location_id ile bağlandı.`,
})}
`,
    },

    // -------------------------------------------------------------- SQL 7-2
    {
      id: 'sql-7-2',
      label: 'SQL 7-2',
      title: 'Nonequijoin',
      en: 'Nonequijoins',
      html: `
${h2('Nonequijoin')}
<p>Matematikten aldığın 92 puan bir tablonun GRADES kolonunda, harf notun da başka bir tablonun LETTER_GRADE kolonunda duruyor olsun. İki tabloda eşit değerli bir kolon olmadığı için puanı harf notuyla = ile eşleştiremezsin.</p>
${term(`Nonequijoin`, `Eşitlik olmadan birleştirme`, `<p>Veri bir aralık olarak tutuluyorsa tabloları = ile değil, değerin hangi aralığa düştüğüne bakarak birleştirirsin; buna nonequijoin denir ve JOIN’li yazımdaki karşılığı = dışında bir koşulla yazılan JOIN ON’dur.</p>`, {
  star: true,
  exam: `When data is recorded using a range, retrieving it is the job of a nonequijoin`,
})}
<p>Koşulu &lt;= ve &gt;= ile de yazabilirsin, ama nonequijoin için daha etkili yol <b>BETWEEN … AND</b>’dir. job_grades tablosunun employees ile ortak bir kolonu yok; her maaş derecesinin (grade_level) en düşük ve en yüksek maaşını tutuyor:</p>
${dbTable('job_grades', ['grade_level', 'lowest_sal', 'highest_sal'], [['A', '1000', '2999'], ['B', '3000', '5999'], ['C', '6000', '9999'], ['D', '10000', '14999'], ['E', '15000', '24999'], ['F', '25000', '40000']])}
${sql(`SELECT last_name, salary, grade_level, lowest_sal, highest_sal
FROM employees, job_grades
WHERE (salary BETWEEN lowest_sal AND highest_sal);`)}
${dbTable('Sonuç', ['last_name', 'salary', 'grade_level', 'lowest_sal', 'highest_sal'], [
  ['Vargas', '2500', 'A', '1000', '2999'], ['Matos', '2600', 'A', '1000', '2999'], ['Davies', '3100', 'B', '3000', '5999'], ['Rajs', '3500', 'B', '3000', '5999'], ['Fay', '6000', 'C', '6000', '9999'], ['...', '...', '...', '...', '...'],
], [], { note: `Fay’in 6000’lik maaşı C aralığının alt sınırına eşit; BETWEEN sınırları da kapsadığı için C ile eşleşti.` })}

${h2('Eşi olmayan satırlar')}
<p>Virgüllü yazımdaki join’ler sadece iki tabloda da eşi olan satırları getirir. Bir tablonun eşi olmayan satırlarını da görmek istersen SQL 6-3’teki LEFT, RIGHT ya da FULL OUTER JOIN’i kullanırsın.</p>
`,
    },
  ],
});
