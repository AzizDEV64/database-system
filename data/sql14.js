// SQL 14: kısıtlar (kaynak: inglizce/SQL/14-2.pdf; 14-1 henüz yok).
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre; CREATE TABLE'lar varchar/numeric ile yazıldı ve gerçek PostgreSQL'de denendi.
// Sessiz düzeltme: tablo düzeyinde FOREIGN KEY yazıldığını söyleyen notta "column level" yazıyordu.
// sqlcode() sek.js'te, NULLV sql2.js'te tanımlı. no: 23 sadece sıralama ve test adresi (#/test/23) içindir.

SECTIONS.push({
  no: 23,
  label: 'SQL 14',
  title: 'Kısıtlar (PRIMARY KEY, FOREIGN KEY, CHECK)',
  en: 'Database Programming with SQL, Section 14',
  quizSub: 'SQL Section 14 quiz',
  desc: 'Tabloya yanlış veri girmesini engelleyen kuralları öğreneceksin: birincil anahtar, yabancı anahtar, ON DELETE seçenekleri ve CHECK.',
  lessons: [
    // -------------------------------------------------------------- SQL 14-2
    {
      id: 'sql-14-2',
      label: 'SQL 14-2',
      title: 'PRIMARY KEY, FOREIGN KEY ve CHECK',
      en: 'PRIMARY KEY, FOREIGN KEY, and CHECK Constraints',
      html: `
${h2('Kısıtlar neden var?')}
<p>Kısıtlar tablolara geçersiz veri girmesini engeller. Okul numaran yanlışlıkla başka birine verilse, mezuniyet için aldığın dersler ona sayılabilir ya da senin yemek kartınla öğle yemeği yiyebilirdi. Verinin doğru kalmasını (data integrity) sağlamak kısıtların işidir.</p>
<p>Bir kısıtı iki yerde tanımlayabilirsin. <b>Kolon düzeyi</b> (column level), CREATE TABLE’da kolonun tanımlandığı satırdır. <b>Tablo düzeyi</b> (table level) ise kolon listesinin altındaki son satırlardır.</p>

${h2('PRIMARY KEY')}
${term(`PRIMARY KEY constraint`, `Birincil anahtar`, `<p>PRIMARY KEY, bir kolonun ya da kolonlar birleşiminin değerlerinin tablodaki her satırı tek başına ayırt etmesini şart koşar; aynı değer iki satırda olamaz.</p>`, {
  star: true,
  exam: `A rule that the values in one column or a combination of columns must uniquely identify each row in a table`,
})}
<p>PRIMARY KEY kısıtının sağlanması için iki şart vardır: birincil anahtarın parçası olan hiçbir kolon NULL olamaz ve bir tabloda sadece bir birincil anahtar olabilir. Bu tek anahtar birden fazla kolondan oluşabilir; buna <b>composite primary key</b> denir.</p>
<p>Kısıtın adına _pk eki koymak iyi bir alışkanlıktır: clients tablosundaki client_number kolonunun kısıtı clients_client_num_pk olabilir. Kolon düzeyinde:</p>
${sql(`CREATE TABLE clients(
  client_number numeric(4) CONSTRAINT clients_client_num_pk PRIMARY KEY,
  first_name    varchar(14),
  last_name     varchar(13)
);`)}
<p>Tablo düzeyinde ise kolon adı, kısıt türünden sonra parantez içinde yazılır:</p>
${sql(`CREATE TABLE clients(
  client_number numeric(4),
  first_name    varchar(14),
  last_name     varchar(13),
  CONSTRAINT clients_client_num_pk PRIMARY KEY (client_number)
);`)}
${term(`Composite primary key`, `Birden fazla kolonlu birincil anahtar`, `<p>Birincil anahtar birden fazla kolondan oluşuyorsa kısıtı tablo düzeyinde tanımlamak zorundasın.</p>`, {
  star: true,
  exam: `If a composite PRIMARY KEY is created, it must be defined at the table level`,
})}
${sql(`CREATE TABLE copy_job_history(
  employee_id   numeric(6,0),
  start_date    date,
  job_id        varchar(10),
  department_id numeric(4,0),
  CONSTRAINT copy_jhist_id_st_date_pk PRIMARY KEY (employee_id, start_date)
);`)}
${mix('Veri tipleri', `Oracle’da bu tablolar VARCHAR2 ve NUMBER ile yazılır; PostgreSQL’de varchar ve numeric kullanılır. Kısıtların yazımı iki veritabanında da aynıdır.`)}

${h2('FOREIGN KEY')}
${term(`FOREIGN KEY constraint`, `Yabancı anahtar`, `<p>FOREIGN KEY bir kolonu ya da kolonlar birleşimini yabancı anahtar yapar; yabancı anahtar başka bir tablonun birincil anahtarına (ya da unique anahtarına) bağlanır ve tablolar arasındaki ilişki bu bağa dayanır.</p>`, {
  star: true,
  exam: `FOREIGN KEY constraints are also called "referential integrity" constraints`,
})}
${term(`Parent and child table`, `Ana tablo ve bağlı tablo`, `<p>Yabancı anahtarı içeren tabloya child, bağlandığı anahtarı içeren tabloya parent tablo denir.</p>`, {
  exam: `The table containing the foreign key is called the "child" table and the table containing the referenced key is called the "parent" table`,
})}
${dbTable('departments (parent)', ['department_id', 'department_name', 'manager_id', 'location_id'], [['90', 'Executive', '100', '1700'], ['110', 'Accounting', '205', '1700'], ['190', 'Contracting', NULLV, '1700']])}
${dbTable('employees (child)', ['employee_id', 'first_name', 'last_name', 'department_id'], [['100', 'Steven', 'King', '90'], ['101', 'Neena', 'Kochhar', '90'], ['102', 'Lex', 'De Haan', '90'], ['205', 'Shelley', 'Higgins', '110'], ['206', 'William', 'Gietz', '110']], [], {
  note: `departments’ın birincil anahtarı department_id, employees’te yabancı anahtar olarak duruyor. Contracting’in (190) hiç çalışanı yok; birincil anahtar değeri yabancı anahtarsız var olabilir.`,
})}
${term(`Referential integrity`, `Yabancı anahtarın kuralı`, `<p>Yabancı anahtarın değeri ya parent tabloda var olan bir değere eşit olmalı ya da NULL olmalıdır; birincil anahtar değeri yabancı anahtarsız var olabilir, ama yabancı anahtarın mutlaka karşılık gelen bir birincil anahtarı olmalıdır.</p>`, {
  star: true,
  exam: `A foreign-key value must match an existing value in the parent table or be NULL`,
})}
<p>Bu yüzden child tabloda yabancı anahtarı tanımlamadan önce parent tablodaki PRIMARY KEY ya da UNIQUE kısıtı tanımlanmış olmalıdır. Olmazsa PostgreSQL “there is no unique constraint matching given keys for referenced table” hatası verir.</p>
<p>Yabancı anahtar kısıtının adına _fk eki koymak iyi bir alışkanlıktır, mesela emps_dept_id_fk. Kısıt parent tablonun adını ve kolonunu REFERENCES ile gösterir. Kolon düzeyinde FOREIGN KEY kelimeleri <b>yazılmaz</b>:</p>
${sql(`CREATE TABLE copy_employees(
  employee_id   numeric(6,0) CONSTRAINT copy_emp_pk PRIMARY KEY,
  first_name    varchar(20),
  last_name     varchar(25),
  department_id numeric(4,0) CONSTRAINT c_emps_dept_id_fk
                  REFERENCES departments(department_id),
  email         varchar(25)
);`)}
<p>Tablo düzeyinde ise FOREIGN KEY kelimeleri ve parantez içinde kolonun adı <b>yazılır</b>:</p>
${sql(`CREATE TABLE copy_employees(
  employee_id   numeric(6,0) CONSTRAINT copy_emp_pk PRIMARY KEY,
  first_name    varchar(20),
  last_name     varchar(25),
  department_id numeric(4,0),
  email         varchar(25),
  CONSTRAINT c_emps_dept_id_fk FOREIGN KEY (department_id)
    REFERENCES departments(department_id)
);`)}

${h2('ON DELETE CASCADE ve ON DELETE SET NULL')}
<p>Yabancı anahtarda bir ON DELETE seçeneği yoksa, child tabloda kendisine bağlı satır olan bir parent satırı silemezsin. copy_employees’te 110 numaralı departmanda çalışanlar olduğu için ${sqlcode('DELETE FROM copy_departments WHERE department_id = 110;')} hata verir. PostgreSQL bunu “update or delete on table "copy_departments" violates foreign key constraint” diye bildirir.</p>
${term(`ON DELETE CASCADE`, `Bağlı satırları da silmek`, `<p>Yabancı anahtar ON DELETE CASCADE ile tanımlandıysa, parent tablodan bir satır silindiğinde child tablodaki ona bağlı satırlar da silinir.</p>`, {
  star: true,
  exam: `Enables the dependent rows in the child table to be deleted when a row in the parent table is deleted`,
})}
${sql(`CREATE TABLE copy_employees(
  employee_id   numeric(6,0) CONSTRAINT copy_emp_pk PRIMARY KEY,
  first_name    varchar(20),
  last_name     varchar(25),
  department_id numeric(4,0),
  email         varchar(25),
  CONSTRAINT cdept_dept_id_fk FOREIGN KEY (department_id)
    REFERENCES copy_departments(department_id) ON DELETE CASCADE
);`)}
<p>Bu tabloda 110 numaralı departmanı silmek çalışır ve o departmanın çalışanları da copy_employees’ten silinir. Bağlı satırların da silineceğine dair hiçbir uyarı gelmez.</p>
${term(`ON DELETE SET NULL`, `Bağlı satırları NULL yapmak`, `<p>ON DELETE SET NULL ile parent satır silindiğinde child tablodaki bağlı satırlar silinmez, yabancı anahtar kolonları NULL olur.</p>`, {
  star: true,
  exam: `Rather than having the rows in the child table deleted, the child rows can be filled with NULL values`,
  more: `<p>Bu, parent tablodaki değerler yeni numaralara çevrilirken işe yarar; mesela stok numaralarını barkod numaralarına çevirirken child tablodaki satırları silmek istemezsin. Yeni barkodlar parent tabloya girilince child satırları baştan oluşturmadan onlara yazabilirsin.</p>`,
})}
${sql(`CONSTRAINT cdept_dept_id_fk FOREIGN KEY (department_id)
  REFERENCES copy_departments(department_id) ON DELETE SET NULL`)}

${h2('CHECK')}
${term(`CHECK constraint`, `Şart koşmak`, `<p>CHECK, sağlanması gereken bir şartı açıkça tanımlar; her satır bu şartı doğru (TRUE) yapmalı ya da bir NULL yüzünden bilinmez (unknown) bırakmalıdır.</p>`, {
  star: true,
  exam: `To satisfy the constraint, each row in the table must make the condition either True or unknown (due to a null)`,
})}
<p>Bu CHECK, end_date’in start_date’ten sonra olmasını sağlar. İki kolona baktığı için tablo düzeyinde tanımlanmak <b>zorundadır</b>:</p>
${sql(`CREATE TABLE copy_job_history(
  employee_id   numeric(6,0),
  start_date    date,
  end_date      date,
  job_id        varchar(10),
  department_id numeric(4,0),
  CONSTRAINT cjhist_emp_id_st_date_pk PRIMARY KEY (employee_id, start_date),
  CONSTRAINT cjhist_end_ck CHECK (end_date > start_date)
);`)}
${note(`end_date’i start_date’ten önce olan bir satır eklemeye çalışırsan PostgreSQL “new row for relation "copy_job_history" violates check constraint "cjhist_end_ck"” hatası verir. end_date NULL ise şart bilinmez olur ve satır eklenir.`)}
<p>CHECK’in şartları:</p>
<ul>
  <li>Sadece tanımlandığı satıra bakar; başka satırlardaki değerlere ya da başka tabloların kolonlarına bakamaz.</li>
  <li>SYSDATE, UID, USER ve USERENV fonksiyonlarını çağıramaz; ${sqlcode("CHECK (SYSDATE > '05-May-1999')")} yazılamaz.</li>
  <li>CURRVAL, NEXTVAL, LEVEL ve ROWNUM pseudo-column’larını kullanamaz; ${sqlcode('CHECK (NEXTVAL > 0)')} yazılamaz.</li>
  <li>Bir kolonun birden fazla CHECK kısıtı olabilir; sayısında sınır yoktur.</li>
</ul>
${mix('CHECK ve PostgreSQL', `Bu kurallar Oracle’ın kurallarıdır. PostgreSQL CHECK’te ${sqlcode('CURRENT_DATE')} kullanmana ve kolon düzeyindeki bir CHECK’in başka bir kolona bakmasına izin verir. CHECK’e alt sorgu yazmak ise PostgreSQL’de de “cannot use subquery in check constraint” hatası verir.`)}
<p>CHECK kolon düzeyinde de tablo düzeyinde de tanımlanabilir. Kolon düzeyinde kolonun satırına yazılır:</p>
${sql(`salary numeric(8,2) CONSTRAINT employees_min_sal_ck CHECK (salary > 0)`)}
<p>Tablo düzeyinde kolon listesinin altına yazılır:</p>
${sql(`CONSTRAINT employees_min_sal_ck CHECK (salary > 0)`)}
`,
    },
  ],
});
