// SQL 13: tabloyu değiştirmek (kaynak: inglizce/SQL/13-3.pdf; 13-1 ve 13-2 henüz yok).
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, komutlar gerçek PostgreSQL'de denendi.
// Kullanıcı "Oracle hiç olmayacak" dedi: MODIFY, SET UNUSED, FLASHBACK TABLE/QUERY, recycle bin, PURGE, RENAME … TO çıkarıldı;
// kolonu değiştirmek ALTER COLUMN … TYPE / SET DEFAULT ile, ad değiştirmek ALTER TABLE … RENAME TO ile PostgreSQL'e göre anlatılır.
// sqlcode() sek.js'te, NULLV sql2.js'te tanımlı. no: 22 sadece sıralama ve test adresi (#/test/22) içindir.

SECTIONS.push({
  no: 22,
  label: 'SQL 13',
  title: 'Tabloyu değiştirmek (ALTER, DROP, TRUNCATE)',
  en: 'Database Programming with SQL, Section 13',
  quizSub: 'SQL Section 13 quiz',
  desc: 'Tablonun kendisini değiştirmeyi öğreneceksin: kolon eklemek, değiştirmek ve silmek, tabloyu silmek, boşaltmak, adını değiştirmek ve tabloya yorum eklemek.',
  lessons: [
    // -------------------------------------------------------------- SQL 13-3
    {
      id: 'sql-13-3',
      label: 'SQL 13-3',
      title: 'Tabloyu değiştirmek',
      en: 'Modifying a Table',
      html: `
${h2('Tablonun kendisini değiştirmek')}
<p>Veritabanları sürekli değişir; değiştirilemeselerdi pek işe yaramazlardı. Şimdiye kadar tablolardaki satırları değiştirdin. Tablonun kendisini değiştirmek, adını değiştirmek, boşaltmak ya da tamamen silmek için DDL komutlarını kullanırsın.</p>
${term(`DDL`, `Tabloyu değiştiren komutlar`, `<p>DDL komutları verinin değil tablonun kendisi üzerinde çalışır: ALTER tabloyu değiştirir, DROP siler, RENAME adını değiştirir, TRUNCATE de içini boşaltır.</p>`, {
  exam: `The DDL commands are used to alter, rename, empty, or simply eliminate a table altogether`,
})}

${h2('ALTER TABLE')}
${term(`ALTER TABLE`, `Tablonun yapısını değiştirmek`, `<p>ALTER TABLE ile yeni kolon ekler, var olan kolonu değiştirir, bir kolona DEFAULT değer verir ya da kolonu silersin.</p>`, {
  star: true,
  exam: `ALTER TABLE statements are used to add a new column, modify an existing column, define a DEFAULT value for a column, drop a column`,
})}

${h2('Kolon eklemek')}
${term(`ADD`, `Yeni kolon eklemek`, `<p>Yeni eklenen kolon her zaman tablonun <b>son</b> kolonu olur, nerede duracağını seçemezsin; tabloda satır varsa yeni kolon bu satırlarda başta NULL’dır.</p>`, {
  star: true,
  exam: `A newly added column always becomes the last column of the table`,
  more: `<p>Kolonu DEFAULT ile eklersen var olan satırlara NULL yerine o değer girer.</p>`,
})}
${sql(`ALTER TABLE my_cd_collection
ADD release_date DATE DEFAULT CURRENT_DATE;

ALTER TABLE my_friends
ADD favorite_game varchar(30);`)}
<p>Tek komutta birden fazla kolon eklemek için her kolona ayrı bir ADD yazar, aralarına virgül koyarsın: ${sqlcode('ADD a varchar(10), ADD b varchar(10)')}.</p>

${h2('Kolonu değiştirmek')}
${term(`ALTER COLUMN`, `Kolonu değiştirmek`, `<p>Bir kolonun veri tipini ve boyutunu ${sqlcode('ALTER COLUMN … TYPE')} ile, DEFAULT değerini ${sqlcode('ALTER COLUMN … SET DEFAULT')} ile değiştirirsin.</p>`, {
  star: true,
  exam: `Modifying a column can include changes to a column's data type, size, and DEFAULT value`,
})}
<ul>
  <li>Kolonu her zaman genişletebilirsin: metin kolonunun boyutunu, sayı kolonunun precision’ını artırabilirsin.</li>
  <li>Kolonu daraltmak ancak içindeki değerler yeni boyuta sığıyorsa olur; sığmıyorsa hata alırsın.</li>
  <li>Veri tipini, içindeki değerler yeni tipe kendiliğinden çevrilebiliyorsa değiştirebilirsin; çevrilemiyorsa “cannot be cast automatically” hatası alırsın.</li>
  <li>DEFAULT değerini değiştirmek sadece bundan sonraki INSERT’leri etkiler.</li>
</ul>
<p>${sqlcode('mod_emp')} tablosunun kolonları ${sqlcode('last_name varchar(20)')} ve ${sqlcode('salary numeric(8,2)')} olsun. Hangi değişiklik yapılabilir?</p>
${table(['Komut', 'Yapılabilir mi?'], [
  [sqlcode('ALTER TABLE mod_emp ALTER COLUMN last_name TYPE varchar(30);'), 'Her zaman; kolon genişliyor.'],
  [sqlcode('ALTER TABLE mod_emp ALTER COLUMN last_name TYPE varchar(10);'), 'Sadece en uzun soyadı en fazla 10 karakterse; yoksa “value too long for type character varying(10)” hatası verir.'],
  [sqlcode('ALTER TABLE mod_emp ALTER COLUMN salary TYPE numeric(10,2);'), 'Her zaman; precision artıyor.'],
  [sqlcode('ALTER TABLE mod_emp ALTER COLUMN salary SET DEFAULT 50;'), 'Her zaman; sadece DEFAULT değişiyor.'],
])}

${h2('Kolonu silmek')}
${term(`DROP COLUMN`, `Kolonu silmek`, `<p>İçinde veri olan bir kolonu da silebilirsin; ama silinen kolonun verileri geri getirilemez.</p>`, {
  star: true,
  exam: `Once a column is dropped, the data values in it cannot be recovered`,
})}
${sql(`ALTER TABLE my_cd_collection
DROP COLUMN release_date;`)}
<p>Tek komutta birden fazla kolon da silebilirsin: ${sqlcode('DROP COLUMN a, DROP COLUMN b')}.</p>

${h2('DROP TABLE')}
${term(`DROP TABLE`, `Tabloyu silmek`, `<p>DROP TABLE tabloyu tamamen siler: bütün verisi ve tablonun tanımı gider; veritabanı sana sormadan tabloyu hemen siler ve silinen tablo geri getirilemez.</p>`, {
  star: true,
  exam: `All data is deleted from the table and the table's description is removed from the Data Dictionary`,
  more: `<p>Tabloyla birlikte ona ait index’ler de silinir. Tabloyu sadece sahibi ya da DBA silebilir.</p>`,
})}
${sql(`DROP TABLE copy_employees;`)}

${h2('Tablonun adını değiştirmek')}
${term(`RENAME TO`, `Tablonun adını değiştirmek`, `<p>Tablonun adını ${sqlcode('ALTER TABLE … RENAME TO')} ile değiştirirsin; bunu sadece tablonun sahibi ya da DBA yapabilir.</p>`, {
  exam: `ALTER TABLE old_name RENAME TO new_name;`,
})}
${sql(`ALTER TABLE my_cd_collection
RENAME TO my_music;`)}

${h2('TRUNCATE')}
${term(`TRUNCATE`, `Tabloyu boşaltmak`, `<p>TRUNCATE tablonun bütün satırlarını siler ve tablonun kullandığı alanı geri verir; DELETE de satırları siler ama alanı geri vermez.</p>`, {
  star: true,
  exam: `Truncating a table removes all rows from a table and releases the storage space used by that table`,
  more: `<p>Tabloyu boşaltmak için tablonun sahibi olmalı ya da bunun için yetkin olmalıdır.</p>`,
})}
${sql(`TRUNCATE TABLE copy_employees;`)}
<p>TRUNCATE, DELETE’ten hızlıdır. Bir işlemin (BEGIN … ROLLBACK) içinde çalıştırdıysan ROLLBACK ile geri alabilirsin.</p>

${h2('COMMENT ON TABLE')}
${term(`COMMENT ON TABLE`, `Tabloya yorum eklemek`, `<p>COMMENT ile bir tabloya ya da kolona açıklama ekleyebilirsin.</p>`, {
  exam: `COMMENT ON TABLE tablename | COLUMN table.column IS 'place your comment here';`,
})}
${sql(`COMMENT ON TABLE employees
IS 'Western Region only';`)}
<p>Tablonun yorumunu psql’de ${sqlcode('\\dt+ employees')} ile görürsün. Yorumu silmek için boş tırnak yazarsın: ${sqlcode("COMMENT ON TABLE employees IS '';")}</p>
`,
    },
  ],
});
