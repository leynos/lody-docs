# Snapshot format

This page specifies the binary file that `exportFile()` returns in
`@loro-dev/flock-wasm` 0.5.0, the version Lody pins
([E-U0](evidence.md#e-u0)). [Replication](replication.md#what-is-appended)
names that file as the snapshot payload of a Flock stream. A reader that
follows this page can turn a snapshot into entries, each with a key, a value
or tombstone marker, optional metadata, and a clock, and can reject a file
that is damaged or that it does not understand.

The page describes the bytes only. It says nothing about how a snapshot
reaches a reader, and it does not depend on any particular reader. The file
begins at the byte `46` of its magic and ends with its last table: any
framing, compression, or encryption that a stream transport applies to that
payload lies outside it and was not examined. The only compression that
belongs to the snapshot is the [per-column kind](#compression) described
below. The updates a stream retains after a snapshot are not part of the
file either; they are
[JSON update bundles](replication.md#json-update-bundles), each beginning
with the byte `7b`.

## How the findings were established

The published package was treated as a black box. Documents were built
through its public interface, exported, and compared byte by byte while one
input changed at a time. Files assembled by hand were then offered to the
package's loaders to learn what they accept. The package's implementation was
not read, disassembled, or translated, and nothing here is quoted from it. The
package is licensed `AGPL-3.0-only` ([E-SF1](evidence.md#e-sf1)).

Every finding carries one of the basis tags in Table 1 and cites a row of the
[evidence index](evidence.md#snapshot-format-probes), which records the exact
inputs and outputs.

| Tag | Meaning |
| --- | ------- |
| Observed | Seen in the bytes the package wrote, or in how the package responded to bytes it was given |
| Declared | Stated by the package's public type declarations |
| Documented | Stated by the package's `README.md` |
| Not established | No evidence was found; the text says what is unknown |

_Table 1: The basis tags attached to each finding._

Four checks support the layout as a whole. A reader written only from these
observations, sharing no code with the package, decoded 1,500 generated
documents holding 803,315 entries and agreed with the package's own JSON
export on every key, metadata map, and clock, and on every value; where a
number differed, it differed only in its last place, which is how the
package's own reading of a number can differ from the stored text
([E-SF24](evidence.md#e-sf24), [E-SF25](evidence.md#e-sf25)). The
[generator](#reproducing-the-probes) of those documents is given below, so
the run can be repeated. Files assembled by hand from the rules below were
accepted by every loader the package has ([E-SF19](evidence.md#e-sf19)). The
same document always produced the same bytes ([E-SF18](evidence.md#e-sf18)).
Finally, readers were written from this page alone, with no access to the
package, the probes, or the first reader. One, written from a draft, decoded
71 files the package wrote and three assembled by hand, and rejected 26
malformed ones with the expected verdict ([E-SF28](evidence.md#e-sf28)).
Another, written from the page as it stood later, decoded all 1,500
generated documents and gave the verdict then recommended for each of 95
hand-made files; the points its author found unclear were then probed and
the page amended ([E-SF30](evidence.md#e-sf30)).

## Notation

All multi-byte fixed-width integers are little-endian. Table 2 defines the
primitives used in the layouts that follow.

| Name | Encoding |
| ---- | -------- |
| `u8` | One byte |
| `u32le` | Four bytes, least significant first |
| `uvar` | Unsigned LEB128: seven value bits per byte, least significant group first, the top bit set on every byte except the last. The shortest form is required |
| `svar` | Signed LEB128: as `uvar`, but the value is two's complement and bit 6 of the last byte is the sign, extended upwards. The shortest form is required |
| `zz` | A signed difference `d` written as the `uvar` of `2d` when `d` is zero or positive and of `-2d - 1` when `d` is negative (zigzag) |
| `bytes` | A `uvar` length followed by that many bytes |
| bitmap of `n` | `ceil(n / 8)` bytes; item `i` is bit `i mod 8` of byte `floor(i / 8)`, counting from the least significant bit. Unused high bits of the last byte are zero |
| text | UTF-8 |

_Table 2: Primitive encodings._

Observed: the fixed-width fields ([E-SF5](evidence.md#e-sf5),
[E-SF22](evidence.md#e-sf22)), bitmaps ([E-SF9](evidence.md#e-sf9)), and the
signed and unsigned variable-length forms ([E-SF15](evidence.md#e-sf15)). The
package rejects a `uvar` or an `svar` that is longer than necessary, and a
bitmap with a padding bit set ([E-SF21](evidence.md#e-sf21),
[E-SF27](evidence.md#e-sf27)). Every value the package wrote fits in 64 bits,
and its strict loaders reject a `uvar` that does not
([E-SF27](evidence.md#e-sf27)). The limit falls on the encoded `uvar`, not on
the value it stands for, so a `zz` difference lies between -2^63 and
2^63 - 1: an item of a list may exceed the one before it by at most
2^63 - 1 and fall below it by at most 2^63. The time 0 followed by
2^63 - 1 can be written, and the package accepts it
([E-SF26](evidence.md#e-sf26)); -1 followed by 2^63 - 1 cannot. An `svar`
beyond 64 bits was not tried. A reader should treat as corrupt a `uvar` or `svar`
beyond 64 bits, and a list whose differences carry a value below zero where
the list holds counters or row numbers, or outside the signed 64-bit range
where it holds times.

Two list encodings recur:

- A **reference list** of `n` unsigned integers is a `uvar` holding the first
  value, then `n - 1` `zz` differences, each from the value before it.
- A **timestamp list** of `n` signed integers is an `svar` holding the first
  value, then `n - 1` `zz` differences.

A list of zero items occupies no bytes. Both forms are observed
([E-SF15](evidence.md#e-sf15)).

## File layout

A file is a 12-byte header, a table directory, and zero or more tables.

```plaintext
offset  size  field
0       4     magic: the ASCII bytes "FLK2" (46 4C 4B 32)
4       4     u32le D: the length of the directory in bytes
8       4     u32le: CRC-32C of the D directory bytes
12      D     directory:
                uvar N: the number of tables
                N entries, each:
                  u32le offset of the table from the start of the file
                  u32le length of the table in bytes
                  u32le CRC-32C of the table's bytes
12 + D  ...   the tables
```

_Figure 1: The header and table directory._

Observed ([E-SF4](evidence.md#e-sf4), [E-SF5](evidence.md#e-sf5),
[E-SF19](evidence.md#e-sf19)); the magic is also documented
([E-SF3](evidence.md#e-sf3)).

- **Magic and version.** The magic is the only version marker. There is no
  separate version field in the header, the directory, or a table. Observed
  ([E-SF5](evidence.md#e-sf5)).
- **Checksum.** CRC-32C is the Castagnoli cyclic redundancy check: reflected
  polynomial `0x82F63B78`, initial value `0xFFFFFFFF`, final complement. Its
  value for the ASCII text `123456789` is `0xE3069283`, and for the single
  byte `00` it is `0x527D5351`. One checksum covers the directory and one
  covers each whole table, from its first byte to its last. Observed
  ([E-SF6](evidence.md#e-sf6)); that tables carry checksums is also documented
  ([E-SF3](evidence.md#e-sf3)).
- **Trailer.** There is none. The file ends with the last byte of the last
  table. Observed ([E-SF5](evidence.md#e-sf5)).
- **Placement.** The package writes the tables one after another, starting
  straight after the directory, with nothing after the last. Its loaders,
  however, follow the directory's offsets: they accept unused bytes between
  the directory and a table, and after the last table. Observed
  ([E-SF22](evidence.md#e-sf22)).
- **Table count.** Every file the package wrote held no table (an empty
  document) or exactly one, including a document of 200,000 entries. The
  package's loaders accept a hand-made file of several tables whose keys do
  not overlap, and return the union of their entries. Where two tables hold
  one key, its strict loaders reject the file and its other loaders keep the
  entry of the earlier table, whatever the clocks. Observed
  ([E-SF19](evidence.md#e-sf19)). When, if ever, the package writes more than
  one table is not established.

## Table layout

A table is a JSON descriptor followed by four sections.

```plaintext
offset  size  field
0       4     u32le J: the length of the descriptor in bytes
4       J     the descriptor: one JSON object, as UTF-8 text
4 + J   ...   the sections
```

_Figure 2: The start of a table. Offsets are from the first byte of the table._

The descriptor has five members. The package writes it without white space,
in this order:

```json
{
  "key_plan": { "key_column_codecs": ["string"] },
  "records_by_key": { "offset": 206, "len": 39 },
  "record_clock_refs": { "offset": 245, "len": 9 },
  "clocks_by_peer": { "offset": 254, "len": 37 },
  "peers": { "offset": 291, "len": 11 }
}
```

`key_column_codecs` lists one codec name per key column, `"string"` or
`"flock_key_part"`; a table has as many key columns as its longest key has
parts. Each of the other four members locates a section: `offset` is counted
from the first byte of the table, and `len` is the section's length in bytes.
Observed ([E-SF5](evidence.md#e-sf5), [E-SF7](evidence.md#e-sf7)).

The package's loaders parse the descriptor as JSON: they accept added white
space and members in another order, and they accept sections placed in any
order with unused bytes between them. They reject a descriptor with a missing
member, an unrecognized member, or an unrecognized codec name. Observed
([E-SF22](evidence.md#e-sf22)).

The four sections describe one set of rows from three directions. Each row is
one entry. Rows are numbered from zero in ascending key order. Each row has
exactly one clock, and each clock belongs to exactly one row.

| Section | Holds | Order |
| ------- | ----- | ----- |
| `peers` | The peer identifiers, and an upper bound on each peer's physical time | Ascending by identifier bytes |
| `clocks_by_peer` | Every clock, with the number of the row it belongs to | By peer, then ascending clock |
| `record_clock_refs` | For every row, the position of its clock in `clocks_by_peer` | Ascending row |
| `records_by_key` | For every row, its key, its value or tombstone marker, and its metadata | Ascending key |

_Table 3: The four sections of a table._

### Peers section

```plaintext
uvar P            the number of peers
string column     P peer identifiers (see "String column")
timestamp list    P physical times, one per peer
```

_Figure 3: The peers section._

Identifiers are text, in strictly ascending order of their UTF-8 bytes. A
peer's position in this list is its **peer index**. When writing a table, the
writer stores for each peer the greatest physical time among that peer's
clocks in the table; it carries no logical counter. Observed
([E-SF17](evidence.md#e-sf17)).

The package's loaders reject identifiers that are out of order and a clock
whose physical time exceeds its peer's stored time. They accept a stored time
greater than every clock of the peer, and a peer that owns no clock. Observed
([E-SF21](evidence.md#e-sf21)).

### Clocks section

```plaintext
uvar C            the number of clocks, equal to the number of rows
uvar G            the number of clock groups
G group entries, each:
  uvar            peer index
  uvar n          the number of clocks in the group
  svar, uvar      the physical time and logical counter of the first clock
  svar, uvar      the physical time and logical counter of the last clock
  uvar a          the length of the group's physical times, in bytes
  uvar b          the length of the group's logical counters, in bytes
  uvar c          the length of the group's row numbers, in bytes
then, for each group in the same order:
  a bytes         timestamp list of n physical times
  b bytes         integer column of n logical counters (see "Integer column")
  c bytes         reference list of n row numbers
```

_Figure 4: The clocks section._

Within a group the clocks belong to one peer and ascend strictly, comparing
physical time first and logical counter second. Groups appear in ascending
peer index; a peer with more clocks than one group holds has several
consecutive groups, each continuing where the last stopped. The first and
last clock stated in a group entry equal the first and last clock of its
data, and the group data fill the rest of the section exactly: the package
rejects a mismatch and a leftover byte ([E-SF27](evidence.md#e-sf27)). The
package put at most 4,096 clocks in a group. Observed ([E-SF14](evidence.md#e-sf14),
[E-SF15](evidence.md#e-sf15)); whether that limit is fixed is not established.

A clock's **ordinal** is its position, counted from zero, in the sequence
formed by reading every group in file order. The clock is the triple of the
physical time and logical counter read from the group, and the identifier of
the group's peer. Its row number names the row it belongs to. Observed
([E-SF7](evidence.md#e-sf7), [E-SF15](evidence.md#e-sf15)).

The package rejects two clocks of one peer with equal physical time and
logical counter ([E-SF21](evidence.md#e-sf21)).

### Clock references section

```plaintext
uvar R            the number of rows
uvar G            the number of reference groups
G group entries, each:
  uvar            the number of the group's first row
  uvar n          the number of rows in the group
  uvar            offset of the group's data, from the first byte after the last group entry
  uvar            length of the group's data, in bytes
then the data: for each group, a reference list of n clock ordinals
```

_Figure 5: The clock references section._

Row `r` takes the clock whose ordinal is the `r`-th value read across the
groups. Each group's list starts afresh with an absolute first value. A
group's first row equals the number of rows in the groups before it; the
package rejects any other value ([E-SF27](evidence.md#e-sf27)). The package put
at most 1,024 rows in a group. Observed ([E-SF14](evidence.md#e-sf14),
[E-SF15](evidence.md#e-sf15)).

This section and the row numbers in the clocks section state the same
relation in both directions. The package's strict loader rejects a file in
which they disagree ([E-SF21](evidence.md#e-sf21)).

### Records section

```plaintext
uvar R            the number of rows
uvar G            the number of record groups
u8 flags          bit 0 set: every group has a metadata column
                  bits 1 to 7: zero
G group entries, each:
  uvar n          the number of rows in the group
  bytes           the key of the group's first row
  bytes           the key of the group's last row
  2 + K + M column locators, each a uvar offset and a uvar length:
                    the key length column
                    K key columns, in descriptor order
                    the value column
                    the metadata column, only when M = 1
then the data area
```

_Figure 6: The records section. `K` is the number of key columns named by the
descriptor, and `M` is bit 0 of `flags`._

Column offsets are counted from the first byte of the data area, which begins
straight after the last group entry. The keys in a group entry use the
[key part encoding](#key-part-encoding), with the parts written one after
another. Rows are in strictly ascending order of those key bytes, compared
byte by byte as unsigned values, so a key that is a prefix of another sorts
first. The package put at most 1,024 rows in a group. Observed
([E-SF7](evidence.md#e-sf7), [E-SF14](evidence.md#e-sf14)).

The package rejects any set flag bit other than bit 0, a table with no rows,
keys that are not strictly ascending, and a group whose stated first or last
key differs from its rows ([E-SF21](evidence.md#e-sf21)).

The peers section and the clocks section must end exactly where their
contents end. The records section and the clock references section locate
their data by offset, and the package accepts an unused byte after the data
of either ([E-SF27](evidence.md#e-sf27)). Whether columns, sections, or tables
may overlap was not tested.

Each group has these columns:

- **Key length column.** An [integer column](#integer-column) of `n` values
  in its bit-packed form, giving the number of parts in each row's key. The
  package's strict loader accepts no other form here, and rejects a value
  greater than `K`. Observed ([E-SF9](evidence.md#e-sf9),
  [E-SF21](evidence.md#e-sf21)).
- **Key column `i`**, for `i` from 0 to `K - 1`, holding part `i` of every key
  that has one. Its form depends on the codec the descriptor names for it:
  - `"string"`: a [string column](#string-column) holding one string for each
    row whose key has more than `i` parts, in row order. Rows with shorter
    keys contribute nothing. The strings are the parts themselves, as plain
    text, not in the key part encoding.
  - `"flock_key_part"`: an [optional bytes column](#optional-bytes-column) of
    `n` items. An item is present exactly when the row's key has more than `i`
    parts, and then holds that one part in the
    [key part encoding](#key-part-encoding).

  The package names a column `"string"` when every part in it, across the
  whole table, is a string, and `"flock_key_part"` otherwise. Its loaders
  accept a string part in a `"flock_key_part"` column. Observed
  ([E-SF10](evidence.md#e-sf10), [E-SF11](evidence.md#e-sf11),
  [E-SF21](evidence.md#e-sf21)).
- **Value column.** An [optional bytes column](#optional-bytes-column) of `n`
  items. A present item is the entry's value as JSON text. An absent item
  marks a tombstone. Observed ([E-SF8](evidence.md#e-sf8)).
- **Metadata column**, when `flags` bit 0 is set. An optional bytes column of
  `n` items. A present item is the entry's metadata, a JSON object, as text.
  An absent item means the entry has no metadata. The package sets the flag
  only when some entry in the table has metadata. Observed
  ([E-SF13](evidence.md#e-sf13)).

## Column encodings

### String column

```plaintext
u8 0x00
u8 mode
mode 0x00 (plain):
  uvar n, then n strings, each as bytes
mode 0x01 (runs):
  uvar r, then r runs, each: a string as bytes, then a uvar repeat count
mode 0x02 (compressed):
  uvar n
  uvar raw          the length of the uncompressed strings
  uvar z            the length of the compressed data
  z bytes           one Zstandard frame; decompressed, it is n strings, each as bytes
```

_Figure 7: The string column._

In the run mode the column's strings are each run's string repeated by its
count, in order; the counts sum to the number of strings. A string column
states its own item count; a reader checks that count against the number it
expects. Observed ([E-SF10](evidence.md#e-sf10)). The package rejects a first
byte other than `0x00`, a mode above `0x02`, a run with a repeat count of
zero, and a string that is not valid UTF-8 ([E-SF21](evidence.md#e-sf21),
[E-SF27](evidence.md#e-sf27)).

### Optional bytes column

```plaintext
u8 tag
bitmap of n       bit set: the item is present
tag 0x01 (plain):
  for each present item, in order: bytes
tag 0x03 (compressed):
  uvar raw        the length of the uncompressed payload
  the rest of the column: one Zstandard frame; decompressed, it is the plain payload
```

_Figure 8: The optional bytes column. The item count `n` comes from the
context._

An absent item occupies no bytes beyond its cleared bit. Observed
([E-SF8](evidence.md#e-sf8), [E-SF13](evidence.md#e-sf13)). The package rejects
tags `0x00`, `0x02`, and `0x04` ([E-SF21](evidence.md#e-sf21)); what those
values might mean elsewhere is not established.

### Integer column

```plaintext
u8 tag
tag 0x00 (differences):
  a timestamp list of n values
tag 0x01 (bit-packed):
  u8 w              the width of each value in bits
  ceil(n * w / 8) bytes
```

_Figure 9: The integer column. The item count `n` comes from the context._

In the bit-packed form, value `i` occupies bits `i * w` to `i * w + w - 1` of
the byte sequence, where bit `j` of the sequence is bit `j mod 8` of byte
`floor(j / 8)`, counted from the least significant bit, and the value's least
significant bit comes first. A width of zero means every value is zero and no
bytes follow. Observed ([E-SF9](evidence.md#e-sf9),
[E-SF15](evidence.md#e-sf15)). The package rejects the tag `0x02`
([E-SF21](evidence.md#e-sf21)), a width of 65, and a set bit beyond the last
value in the final byte ([E-SF27](evidence.md#e-sf27)). A reader should treat
a width above 64 as corrupt.

### Compression

Compression is applied to single columns, never to a section, a table, or the
file. The only algorithm observed is Zstandard. A compressed column holds one
standard Zstandard frame, and the frames the package wrote decoded with a
stock decoder and no dictionary. The stated uncompressed length is exact: the
package rejects a frame that decompresses to any other length. Observed
([E-SF13](evidence.md#e-sf13), [E-SF21](evidence.md#e-sf21)); that columns use
Zstandard is also documented ([E-SF3](evidence.md#e-sf3)).

The package wrote a string column plainly, as runs, and as a Zstandard frame
in different probes ([E-SF10](evidence.md#e-sf10)), and it compressed a value
column that held a single value of 40 bytes
([E-SF13](evidence.md#e-sf13)). Those are observations
of particular files, not a rule: how the package chooses a form is not
established, and a reader does not need to know. A reader must accept every
form in any column that allows it: `Flock.strictFromFile` accepts a file
that uses only the plain forms. Observed ([E-SF19](evidence.md#e-sf19)).

## Key part encoding

A key is a list of parts. Each part starts with a tag byte that also fixes
its sort order across types. The encoding is self-delimiting, so the parts of
a whole key are simply written one after another.

| Tag | Part | Bytes after the tag |
| --- | ---- | ------------------- |
| `0x02` | String | The UTF-8 bytes, with every `00` byte followed by `FF`, then a closing `00` |
| `0x0C` to `0x13` | Negative integer | `n` bytes, where `n` is `0x14` minus the tag: the big-endian form of the value plus `256^n - 1` |
| `0x14` | Zero | None |
| `0x15` to `0x1C` | Positive integer | `n` bytes, where `n` is the tag minus `0x14`: the big-endian value |
| `0x21` | Floating-point number | Eight bytes: the big-endian IEEE 754 double, with its sign bit inverted when the number is not negative, and with every bit inverted when it is negative |
| `0x26` | `false` | None |
| `0x27` | `true` | None |

_Table 4: Key part tags._

Observed ([E-SF12](evidence.md#e-sf12)), with these details:

- An integer uses the fewest bytes that hold its magnitude, from one to eight.
  The package rejects an integer part with a redundant leading byte, of
  either sign ([E-SF27](evidence.md#e-sf27)).
- The tags can express integers beyond the signed 64-bit range, up to
  2^64 - 1 under `0x1c`. The package writes none, and a file holding one
  cannot be read back ([E-SF27](evidence.md#e-sf27)); a reader should treat
  such a part as corrupt.
- A number that is a whole value from −2^63 up to, but not including, 2^63
  is written as an integer, including `3.0`, negative zero and −2^63 itself.
  Any other number is written as a floating-point part; 2^63 itself is. The
  package's loaders nonetheless accept a floating-point part that holds a
  whole value, and its recover loaders then report that key with an integer
  part ([E-SF27](evidence.md#e-sf27)).
- The package writes only string, number, and boolean parts. Its `put`
  refuses `null`, arrays, and objects as key parts, and its strict loader
  rejects the tags `0x00` and `0x05`. No encoding for those types is
  established.
- A key may have no parts. Its encoding is empty, and it sorts first.

## Values, metadata, and clocks

**Values.** A value is the UTF-8 text of one JSON value: `1`, `"two"`,
`null`, `{"a":1}`. The package writes it compactly, with no white space, and
writes object members in ascending order of name whatever order they were
given in. It leaves characters outside ASCII unescaped. A number that is not
finite is stored as `null`. A whole number too large for a 53-bit integer is
written with a fraction or exponent, such as `9007199254740994.0` or
`1.2345678901234567e+19`. Observed ([E-SF8](evidence.md#e-sf8),
[E-SF25](evidence.md#e-sf25)).

The stored text is the value. For one tested input, the package's own
reading of a stored number differed from the text in the last place, so a
reader should parse the text with its own JSON parser and not expect the
package's reading to match to the last bit ([E-SF25](evidence.md#e-sf25)).

**Metadata.** Metadata is the text of one JSON object. An entry with an empty
object as metadata is distinct in the file from an entry with none. A
tombstone may carry metadata. Observed ([E-SF13](evidence.md#e-sf13)).

**Clocks.** A clock is a physical time, a logical counter, and a peer
identifier, matching the declared entry clock type
([E-SF2](evidence.md#e-sf2)).

- _Physical time_ is a signed 64-bit integer. The package's write interface
  produced only values from 0 to 2^63 - 1: it drops the fraction of a
  fractional timestamp and replaces a negative one with zero. Its loaders
  disagree about a negative physical time in a file: `fromFile`,
  `strictFromFile`, `importFile` and `recoverImportFile` load it, and
  `strictImportFile` and `recoverFromFile` reject it. Observed
  ([E-SF16](evidence.md#e-sf16), [E-SF26](evidence.md#e-sf26)).
- _Logical counter_ is an unsigned integer from 0 to 2^63 - 1; the package
  rejects 2^63. Observed ([E-SF26](evidence.md#e-sf26)).
- _Peer identifier_ is text. The package's write interface requires fewer
  than 128 bytes ([E-SF3](evidence.md#e-sf3)), and accepts the empty string. Its
  loaders divide over an identifier of 128 bytes in a file exactly as they
  do over a negative physical time. Observed ([E-SF26](evidence.md#e-sf26)).
  Since the package writes neither, a reader loses nothing by rejecting both
  as corrupt, and this page leaves that choice to the reader.

## Peers and version metadata

A snapshot holds only the winning entry for each key. An entry that was
overwritten leaves no trace: not its value, not its clock, and not its peer.
Three consequences follow. Observed ([E-SF17](evidence.md#e-sf17)).

- **A peer whose every entry was overwritten is absent** from the peers
  section and from the clocks.
- **No version vector is stored.** The visible version vector, the one
  `version()` returns, can be derived: for each peer, take the greatest clock
  among its entries across all tables. In one table that is the last clock of
  the peer's last clock group, so compare that clock for the peer in every
  table in which it appears and keep the greatest. The peers section of a
  table holds only the physical-time half of that table's maximum.
- **The information that distinguishes `inclusiveVersion()` is not in the
  file.** In the package, that vector also counts clocks a peer issued for
  entries since overwritten ([E-SF2](evidence.md#e-sf2)). After one test
  document was exported and loaded into a new document, by each of the six
  loaders the declarations list, the vector that `inclusiveVersion()`
  returned equalled the one `version()` returned, and the overwritten peer
  was gone from it.

Loading into a document that already holds entries merges the file's entries
with them by clock, and the file again contributes only what it carries.
After such an import the visible vector covered the entries that won. The
inclusive vector kept the importing document's own overwritten peers, and
gained the clock of a file entry that lost to a newer local one; it did not
gain the peer that had been overwritten in the exporting document before the
export. Observed ([E-SF29](evidence.md#e-sf29)).

A reader that bootstraps from a snapshot therefore knows the visible state
exactly, and cannot learn from the snapshot alone how far any peer's clock
had advanced beyond its surviving entries.

## Special documents

- **An empty document** is 13 bytes: the magic, a directory length of 1, the
  checksum of the single byte `00`, and a table count of zero.

  ```plaintext
  46 4C 4B 32   01 00 00 00   51 53 7D 52   00
  ```

  A document in which a key was deleted but never written is also empty,
  since deleting an absent key records nothing. Observed
  ([E-SF4](evidence.md#e-sf4)).
- **A document holding only tombstones** has one table like any other. Each
  row has a key and a clock, and the value column is a tag, an all-zero
  bitmap, and nothing else. For one deleted key the value column is the two
  bytes `01 00`. Observed ([E-SF8](evidence.md#e-sf8)).
- **A JSON `null` value** is a present item holding the four bytes of the
  text `null`. It is unrelated to a tombstone, which is an absent item.
  Observed ([E-SF8](evidence.md#e-sf8)).

## Annotated example

The 327 bytes below are the snapshot of a document built with the
[probe harness](#reproducing-the-probes) by these calls
([E-SF7](evidence.md#e-sf7)):

```js
const f = new Flock("p");
f.put(["a"], 1, 1000);
f.put(["b"], null, 1000);
f.put(["c"], "x", 1000);
f.setPeerId("q");
f.delete(["c"], 1001);
```

The document then holds a value, a JSON `null`, and a tombstone. Peer `p`
wrote three entries in one millisecond, so their logical counters are 0, 1
and 2; peer `q` then replaced the third with a tombstone.

```plaintext
0000  46 4c 4b 32 0d 00 00 00 35 b0 79 c7 01 19 00 00   FLK2....5.y.....
0010  00 2e 01 00 00 8e 97 af d6 ca 00 00 00 7b 22 6b   .............{"k
0020  65 79 5f 70 6c 61 6e 22 3a 7b 22 6b 65 79 5f 63   ey_plan":{"key_c
0030  6f 6c 75 6d 6e 5f 63 6f 64 65 63 73 22 3a 5b 22   olumn_codecs":["
0040  73 74 72 69 6e 67 22 5d 7d 2c 22 72 65 63 6f 72   string"]},"recor
0050  64 73 5f 62 79 5f 6b 65 79 22 3a 7b 22 6f 66 66   ds_by_key":{"off
0060  73 65 74 22 3a 32 30 36 2c 22 6c 65 6e 22 3a 33   set":206,"len":3
0070  39 7d 2c 22 72 65 63 6f 72 64 5f 63 6c 6f 63 6b   9},"record_clock
0080  5f 72 65 66 73 22 3a 7b 22 6f 66 66 73 65 74 22   _refs":{"offset"
0090  3a 32 34 35 2c 22 6c 65 6e 22 3a 39 7d 2c 22 63   :245,"len":9},"c
00a0  6c 6f 63 6b 73 5f 62 79 5f 70 65 65 72 22 3a 7b   locks_by_peer":{
00b0  22 6f 66 66 73 65 74 22 3a 32 35 34 2c 22 6c 65   "offset":254,"le
00c0  6e 22 3a 33 37 7d 2c 22 70 65 65 72 73 22 3a 7b   n":37},"peers":{
00d0  22 6f 66 66 73 65 74 22 3a 32 39 31 2c 22 6c 65   "offset":291,"le
00e0  6e 22 3a 31 31 7d 7d 03 01 00 03 03 02 61 00 03   n":11}}......a..
00f0  02 63 00 00 03 03 09 0c 09 01 01 07 00 00 03 01   .c..............
0100  61 01 62 01 63 01 03 01 31 04 6e 75 6c 6c 03 01   a.b.c...1.null..
0110  00 03 00 03 00 02 02 03 02 00 02 e8 07 00 e8 07   ................
0120  01 03 03 02 01 01 e9 07 00 e9 07 00 02 02 01 e8   ................
0130  07 00 00 00 02 00 02 e9 07 00 00 02 02 00 00 02   ................
0140  01 70 01 71 e8 07 02                              .p.q...
```

_Figure 10: The example snapshot. Its SHA-256 digest is
`bf27154547889c94b1ec5ac7696f4ceeb7bdcd48a242a606118848d791a47f82`._

**Header and directory.**

| Offset | Bytes | Meaning |
| ------ | ----- | ------- |
| `0000` | `46 4c 4b 32` | Magic, `FLK2` |
| `0004` | `0d 00 00 00` | Directory length, 13 |
| `0008` | `35 b0 79 c7` | CRC-32C of bytes `000c` to `0018`, `0xC779B035` |
| `000c` | `01` | One table |
| `000d` | `19 00 00 00` | The table starts at offset 25 (`0019`) |
| `0011` | `2e 01 00 00` | The table is 302 bytes long, ending the file at 327 |
| `0015` | `8e 97 af d6` | CRC-32C of bytes `0019` to `0146`, `0xD6AF978E` |

_Table 5: The header and directory of the example._

**Table descriptor.**

| Offset | Bytes | Meaning |
| ------ | ----- | ------- |
| `0019` | `ca 00 00 00` | Descriptor length, 202 |
| `001d` | `7b` … `7d` | The descriptor shown under [table layout](#table-layout): one `string` key column, and four sections at table offsets 206, 245, 254 and 291 |

_Table 6: The table descriptor of the example. A table offset `t` is file
offset `t + 25`._

**Records section**, at table offset 206, file offset `00e7`, 39 bytes.

| Offset | Bytes | Meaning |
| ------ | ----- | ------- |
| `00e7` | `03` | Three rows |
| `00e8` | `01` | One record group |
| `00e9` | `00` | Flags: no metadata column |
| `00ea` | `03` | The group has three rows |
| `00eb` | `03 02 61 00` | First key, 3 bytes: a string part `a` |
| `00ef` | `03 02 63 00` | Last key, 3 bytes: a string part `c` |
| `00f3` | `00 03` | Key length column: data offset 0, length 3 |
| `00f5` | `03 09` | Key column 0: data offset 3, length 9 |
| `00f7` | `0c 09` | Value column: data offset 12, length 9 |
| `00f9` | `01 01 07` | Data area starts. Key lengths, bit-packed, width 1, bits `111`: every key has one part |
| `00fc` | `00 00 03 01 61 01 62 01 63` | Key column 0: string column, plain, three strings `a`, `b`, `c` |
| `0105` | `01 03 01 31 04 6e 75 6c 6c` | Value column: plain, bitmap `011`. Row 0 is the text `1`, row 1 is the text `null`, and row 2 is absent, a tombstone |

_Table 7: The records section of the example._

**Clock references section**, at table offset 245, file offset `010e`, 9
bytes.

| Offset | Bytes | Meaning |
| ------ | ----- | ------- |
| `010e` | `03` | Three rows |
| `010f` | `01` | One reference group |
| `0110` | `00 03 00 03` | The group starts at row 0, has 3 rows, and its data is at offset 0 with length 3 |
| `0114` | `00 02 02` | Reference list: 0, then +1, then +1. Rows 0, 1 and 2 take clock ordinals 0, 1 and 2 |

_Table 8: The clock references section of the example._

**Clocks section**, at table offset 254, file offset `0117`, 37 bytes.

| Offset | Bytes | Meaning |
| ------ | ----- | ------- |
| `0117` | `03` | Three clocks |
| `0118` | `02` | Two clock groups |
| `0119` | `00 02` | Group 0: peer index 0, two clocks |
| `011b` | `e8 07 00` | First clock: physical time 1000, counter 0 |
| `011e` | `e8 07 01` | Last clock: physical time 1000, counter 1 |
| `0121` | `03 03 02` | Lengths: 3 bytes of physical times, 3 of counters, 2 of row numbers |
| `0124` | `01 01` | Group 1: peer index 1, one clock |
| `0126` | `e9 07 00` | First clock: physical time 1001, counter 0 |
| `0129` | `e9 07 00` | Last clock: the same |
| `012c` | `02 02 01` | Lengths: 2, 2 and 1 |
| `012f` | `e8 07 00` | Group 0 physical times: 1000, then +0 |
| `0132` | `00 00 02` | Group 0 counters, as differences: 0, then +1 |
| `0135` | `00 02` | Group 0 row numbers: 0, then +1. Ordinals 0 and 1 belong to rows 0 and 1 |
| `0137` | `e9 07` | Group 1 physical time: 1001 |
| `0139` | `00 00` | Group 1 counter, as differences: 0 |
| `013b` | `02` | Group 1 row number: 2. Ordinal 2 belongs to row 2 |

_Table 9: The clocks section of the example._

**Peers section**, at table offset 291, file offset `013c`, 11 bytes.

| Offset | Bytes | Meaning |
| ------ | ----- | ------- |
| `013c` | `02` | Two peers |
| `013d` | `00 00 02 01 70 01 71` | String column, plain, two strings: `p` is peer index 0 and `q` is peer index 1 |
| `0144` | `e8 07 02` | Greatest physical times: 1000 for `p`, then +1, so 1001 for `q` |

_Table 10: The peers section of the example._

Decoded, the snapshot holds the entries in Table 11.

| Row | Key | Value | Clock (physical time, logical counter, peer) |
| --- | --- | ----- | -------------------------------------------- |
| 0 | `["a"]` | `1` | 1000, 0, `p` |
| 1 | `["b"]` | `null` | 1000, 1, `p` |
| 2 | `["c"]` | None: a tombstone | 1001, 0, `q` |

_Table 11: The entries the example decodes to._

The overwritten write of `["c"]`, with clock (1000, 2, `p`), appears nowhere.
Before the export, `inclusiveVersion()` reported `p` at (1000, 2); the file
supports only (1000, 1) ([E-SF17](evidence.md#e-sf17)).

## Reading procedure

A reader that follows these steps recovers every entry. Any failed check
means the file must be rejected; the next section says how to classify the
failure.

1. Check that the file has at least 12 bytes and starts with `FLK2`.
2. Read the directory length, check that the directory lies inside the file,
   and verify its checksum.
3. Read the table count and that many directory entries. Check that the
   directory has no bytes left over.
4. For each table, check that it lies inside the file and verify its
   checksum. Then read its descriptor and locate its four sections, checking
   that each lies inside the table.
5. Read the peers section.
6. Read the clocks section into one sequence of clocks, each with a peer
   identifier, physical time, logical counter, and row number.
7. Read the clock references section into one clock ordinal per row.
8. Read the records section group by group. For each row, take the key
   length, gather that many parts from the key columns, and take the value
   and metadata items.
9. Join each row to the clock at its ordinal. Check that the clock's row
   number is that row.
10. Emit, for each row, the key, the value text or a tombstone marker, the
    metadata text if present, and the clock.
11. With several tables, emit the rows of all of them. No order is defined
    between the rows of different tables; a reader that needs one sorts by
    key bytes.

The package's two strict loaders, `strictFromFile` and `strictImportFile`,
make further checks, listed in Table 12. A reader that makes them too will
reject every file that both reject for these reasons. Observed
([E-SF21](evidence.md#e-sf21), [E-SF27](evidence.md#e-sf27)).

| Check | Where |
| ----- | ----- |
| Every `uvar` and `svar` is in its shortest form | Everywhere |
| Unused bits are zero | Every bitmap and bit-packed integer column |
| Strings are valid UTF-8, and no run repeats zero times | String columns |
| Integer key parts use the fewest bytes | Key parts |
| Each column, each run of physical times, and each reference list fills its stated length exactly | Records, clocks and clock references sections |
| Clock groups appear in ascending peer index | Clocks section |
| A compressed column decompresses to exactly its stated length | String and optional bytes columns |
| The row counts of the records, clock references and clocks sections are equal, and not zero | Table |
| Groups cover exactly the stated number of rows | Records section |
| Keys ascend strictly; each group's stated first and last key match its rows | Records section |
| No key has more parts than the table has key columns | Records section |
| Peer identifiers ascend strictly | Peers section |
| No clock's physical time exceeds its peer's stored time | Clocks section |
| A peer's clocks ascend strictly; no two are equal | Clocks section |
| Each clock group's stated first and last clock match its data, and no bytes follow the last group | Clocks section |
| No bytes follow the physical times | Peers section |
| Each reference group's first row equals the rows before it | Clock references section |
| Logical counters are below 2^63 | Clocks section |
| The clock named for a row names that row in return | Both reference directions |
| No key, compared as key bytes, appears in two tables; both hand-made files that broke this were rejected | File |

_Table 12: Further checks the package's strict loader makes._

`strictFromFile` does not check that a value is valid UTF-8 or valid JSON,
or that metadata is a JSON object; such an entry surfaces only when it is
read. `strictImportFile` rejects all three
([E-SF21](evidence.md#e-sf21), [E-SF27](evidence.md#e-sf27)). No loader, strict
or not, throws for an integer key part outside the signed 64-bit range, such
as 2^63 or 2^64 - 1 under the tag `0x1c`: each opens the file, and reading
then yields an empty result ([E-SF27](evidence.md#e-sf27)). A reader should
make all four checks as it decodes, and treat a failure as corrupt.

## Rejecting a file

### What the package does

The package offers six loaders, and they differ sharply in what they
verify. Observed ([E-SF20](evidence.md#e-sf20), [E-SF21](evidence.md#e-sf21),
[E-SF26](evidence.md#e-sf26), [E-SF27](evidence.md#e-sf27)), and consistent with
the documented contrast between a lazy and a strict open
([E-SF3](evidence.md#e-sf3)). The file names in Table 13 are rows of the
[hand-made files](evidence.md#hand-made-snapshot-files) table, which gives
each file's bytes and the response of every loader to it.

| Input | `strictFromFile` | `strictImportFile` | `fromFile` | `importFile` | `recoverFromFile`, `recoverImportFile` |
| ----- | ---------------- | ------------------ | ---------- | ------------ | -------------------------------------- |
| Fewer than 4 bytes, or an `FLK2` file whose magic was changed, to `FLOK` among others ([L1](evidence.md#h-l1) to L7) | Throws | Throws | Throws | Throws | Throw |
| `FLK2`, then truncated or with a wrong directory checksum ([L8](evidence.md#h-l8) to L14) | Throws | Throws | Throws | Returns an empty document, with a console warning | Return an empty document and report one skipped item |
| Wrong table checksum, or a changed byte inside a table ([L15](evidence.md#h-l15), L16) | Throws | Throws | Opens; reading yields an empty result and a console warning | As above | As above |
| Valid checksums, but a broken structure from Table 12 ([S1](evidence.md#h-s1) to S25, S29, S30, [G6](evidence.md#h-g6) to G14, G17 to G20, G24) | Throws | Throws | Opens; reading yields an empty result and a console warning | As above | As above |
| Valid checksums, but peers out of order, a peer's time below its clock, a counter of 2^63, a damaged peers or clocks section, clock groups out of peer order, or a descriptor fault ([S26](evidence.md#h-s26), S27, S31, [G1](evidence.md#h-g1) to G3, G21, [T5](evidence.md#h-t5) to T8) | Throws | Throws | Throws | Throws | Throw |
| Two entries with one clock ([S28](evidence.md#h-s28)) | Throws | Throws | Loads both | Loads both | Load both, and move one counter on |
| One key in two tables ([P2](evidence.md#h-p2), P3) | Throws | Throws | Loads the earlier table's entry | As `fromFile` | As `fromFile` |
| A value that is not UTF-8 or not JSON, or metadata that is not an object ([S32](evidence.md#h-s32), S33, [G15](evidence.md#h-g15)) | Opens; reading yields an empty result and a console warning | Throws | As `strictFromFile` | Returns an empty document, with a console warning | Return an empty document and report one skipped item |
| An integer key part outside the signed 64-bit range ([G22](evidence.md#h-g22), G23) | Opens; reading yields an empty result and a console warning | Returns an empty document, with a console warning | As `strictFromFile` | As `strictImportFile` | Return an empty document and report one skipped item |
| A negative physical time, or a peer identifier of 128 bytes ([V13](evidence.md#h-v13), V14, V16) | Accepts | Throws | Accepts | Accepts | `recoverFromFile` throws; `recoverImportFile` accepts |
| Unused bytes after the last table, or before a table ([T1](evidence.md#h-t1), T2) | Accepts | Accepts | Accepts | Accepts | Accept |

_Table 13: How the package's loaders respond to damaged input._

Two points matter to anyone comparing a reader with the package:

- `importFile`, `fromFile` and the recover loaders can turn a damaged
  snapshot into an empty or partial document without throwing. Only the
  strict loaders are a sound reference for what must be rejected, and of the
  two `strictImportFile` is the stricter: it rejected every file that any
  other loader rejected. Even it lets an out-of-range integer key part
  through.
- The package separates none of "unsupported", "unrecognized", and
  "corrupt". It reports an unrecognized codec name or tag in the same way as
  a damaged byte. For each of the seven tested inputs that did not start
  with `FLK2`, an `FLK2` body under the magic `FLOK` among them, all six
  loaders threw one generic error that does not mention the format. Observed
  ([E-SF20](evidence.md#e-sf20)).
- A well-formed legacy file is a different matter: all six loaders of
  version 0.5.0 load one ([E-SF23](evidence.md#e-sf23)). The verdict
  "unsupported" that Table 14 gives the `FLOK` magic reflects the scope of
  this page, which does not specify the legacy format. It does not describe
  what the package does with such a file.

### Classifying a rejected file

Since the package draws no such line, the rule below is a recommendation
built on what the magic and the checksums make possible. It is not an
observed behaviour. A reader should report three failures separately:

- **Unsupported**: the input is recognized as a Flock snapshot, in a format
  or with a construct that this page does not define.
- **Unrecognized**: the input begins with neither known magic, so nothing
  identifies it as a snapshot. The verdict makes no claim about the cause.
  The input may be a later format under a new magic, a snapshot damaged in
  its first four bytes, or something else, and the bytes give no way to tell
  these apart.
- **Corrupt**: the input begins as the format on this page does, and then
  breaks one of its rules.

A checksum that verifies makes accidental damage unlikely; it cannot rule
out damage that happens to preserve the checksum, nor a file altered
deliberately with its checksums recomputed. An unknown construct inside
verified bytes is therefore more likely the work of a writer this page does
not cover than of damage, and anything else more likely damage. The verdicts
"unsupported" and "corrupt" in Table 14 name the likelier reading, not a
proven one.

The rows of Table 14 apply in order, and the first that matches gives the
verdict. A reader should verify the directory and every table's bounds and
checksum before it interprets any table, so that the verdict does not depend
on which table holds the fault. "Unknown member" covers a member at any depth
of the descriptor.

| Condition | Verdict |
| --------- | ------- |
| Fewer than 4 bytes | Unrecognized |
| The file starts with `FLOK` | Unsupported: the legacy format (see [format versions](#format-versions)) |
| The first four bytes are neither `FLK2` nor `FLOK` | Unrecognized |
| The file starts with `FLK2` and has fewer than 12 bytes | Corrupt |
| The directory or a table runs past the end of the file | Corrupt |
| A checksum does not verify | Corrupt |
| Checksums verify, and the descriptor has an unknown member or codec name | Unsupported |
| Checksums verify, and a column has an unknown tag, first byte, or mode, a key part has an unknown tag, or `flags` has an unknown bit | Unsupported |
| Checksums verify, and the descriptor lacks a member this page requires | Corrupt |
| Checksums verify, and a column uses a form this page defines in a place that does not allow it, as a key length column in the differences form does | Corrupt |
| Checksums verify, and any other check fails | Corrupt |

_Table 14: A recommended classification of rejected files._

Whether a later format would keep the `FLK2` magic and add descriptor members
or column tags, or would change the magic, is not established. No file with a
third magic was seen. An unknown magic therefore has a verdict of its own,
and a reader must not report it as either of the other two. The package
throws the same error for each of the six files that Table 14 classes as
unrecognized ([L1](evidence.md#h-l1) to L6; [E-SF20](evidence.md#e-sf20)).

## Format versions

Two formats exist. Observed ([E-SF23](evidence.md#e-sf23)); both magics are
also documented ([E-SF3](evidence.md#e-sf3)).

| Magic | Format | Written by |
| ----- | ------ | ---------- |
| `FLK2` | The format on this page | `exportFile()` in package versions 0.4.4, 0.5.0 and 0.6.0, which produced identical bytes for one test document |
| `FLOK` | A legacy page-based format, not specified here | `exportFile()` in package version 0.3.4, and `exportFileDeprecatedV1()` in 0.5.0 |

_Table 15: The two file formats and what writes them._

The first four bytes separate the two. Version 0.5.0 reads both, with each
of its six loaders ([E-SF23](evidence.md#e-sf23)), and its declarations mark
the legacy exporter as deprecated and kept for migration
([E-SF2](evidence.md#e-sf2)). The package versions between 0.3.4 and 0.4.4 were
not tested, so the release in which `exportFile()` changed format is not
established. Within `FLK2` no revision marker exists, and no second revision
was seen.

The legacy format's layout was not examined. A snapshot written by a package
older than 0.4.4 may be in that format.

## Limits and ranges

| Quantity | Range | Basis |
| -------- | ----- | ----- |
| Directory length, table offset, table length | Each below 2^32: a `u32le` field | Observed ([E-SF5](evidence.md#e-sf5)) |
| Whole file | No bound established. A table's offset and length are separate fields, so the fields alone do not keep their sum below 2^32, and no file of that size was written or loaded | Not established |
| Table count | A `uvar`; 130 tables were accepted | Observed ([E-SF19](evidence.md#e-sf19)) |
| Rows per record group or reference group | 1 to 1,024 as written | Observed ([E-SF14](evidence.md#e-sf14)) |
| Clocks per clock group | 1 to 4,096 as written | Observed ([E-SF14](evidence.md#e-sf14)) |
| Physical time | Signed 64-bit; 0 to 2^63 - 1 as written; a negative value loads in four loaders of six | Observed ([E-SF16](evidence.md#e-sf16), [E-SF26](evidence.md#e-sf26)) |
| Logical counter | 0 to 2^63 - 1 | Observed ([E-SF26](evidence.md#e-sf26)) |
| Peer identifier | Fewer than 128 bytes as written; 128 bytes load in four loaders of six | Documented ([E-SF3](evidence.md#e-sf3)); observed ([E-SF26](evidence.md#e-sf26)) |
| Key parts | 0 to at least 9 | Observed ([E-SF9](evidence.md#e-sf9)) |

_Table 16: Limits and ranges._

The group sizes are what the package wrote. Whether its loaders accept larger
groups was not tested, and a reader should take each group's size from the
file.

## What could not be established

- Whether the package ever writes more than one table, and by what rule it
  would divide entries between them.
- The meaning of the optional bytes column tags `0x00` and `0x02`, of the
  first byte of a string column, and of `flags` bits 1 to 7. Only the values
  given above were written or accepted.
- How the package chooses between the plain, run, bit-packed, difference and
  compressed forms.
- Whether the group size limits are fixed, and whether larger groups or
  groups of no rows load.
- Whether tables, sections, or columns may overlap one another.
- Whether a file of 4 GiB or more can be written or loaded.
- How the package treats a descriptor that repeats a member name, one that
  names more key columns than any key uses, or bytes that follow a Zstandard
  frame inside a column's stated length.
- Why `strictImportFile` and `recoverFromFile` reject a negative physical
  time and a 128-byte peer identifier that the other loaders accept.
- The Zstandard parameters the package uses, beyond the fact that its frames
  decode with a stock decoder and no dictionary.
- Any encoding for `null`, array, or object key parts.
- How a later format revision would be marked.
- The layout of the legacy `FLOK` format, and the package release that
  stopped writing it.
- Which of the package's loaders any other library uses to apply a snapshot.

## Reproducing the probes

The probes ran under Node.js 22.23.4 on Linux x86-64 against
`@loro-dev/flock-wasm` 0.5.0 as published to npm, whose integrity value is in
[E-SF1](evidence.md#e-sf1). Install it in an empty directory outside any
project:

```sh
npm install --ignore-scripts @loro-dev/flock-wasm@0.5.0
```

A probe is a short script that builds a document through the public
interface and prints the export. The third argument of `put` and the second
of `delete` are explicit timestamps, which make the output repeatable.

```js
const { Flock } = require("@loro-dev/flock-wasm");

const hex = (bytes) =>
  Buffer.from(bytes).toString("hex").replace(/(..)/g, "$1 ").trim();

const f = new Flock("p");
f.put(["a"], 1, 1000);
f.put(["b"], null, 1000);
f.put(["c"], "x", 1000);
f.setPeerId("q");
f.delete(["c"], 1001);

console.log(hex(f.exportFile()));
console.log(JSON.stringify(f.exportJson()));
```

This script prints the bytes of Figure 10. The evidence rows give each probe
in the same terms: the calls made, and the bytes or the response that
resulted. A clock can also be set exactly by importing a JSON bundle, whose
records carry the clock as text ([E-SF2](evidence.md#e-sf2)):

```js
const g = new Flock("z");
g.importJson({
  version: 0,
  entries: { '["a"]': { c: "1000,64,p", d: 1 } },
});
```

Probes of malformed input assembled files by hand from the layouts on this
page, changed one field, and passed the bytes to every loader. Both checksums
were recomputed except in the files that test a wrong or stale checksum (L14
to L16). The
[hand-made files](evidence.md#hand-made-snapshot-files) table records each
such file exactly: the package export it starts from, the bytes removed and
inserted, the length and SHA-256 of the result, and what each of the six
loaders did with it. Anyone can rebuild a file from its row and repeat the
probe.

The randomized runs ([E-SF24](evidence.md#e-sf24),
[E-SF30](evidence.md#e-sf30)) used the generator below. Document `s` is
`generate(Flock, s)`; the generator draws every choice from a fixed
pseudo-random sequence seeded with `s`, so the same seed gives the same
document and the same export.

```js
function generate(Flock, seed) {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (n) => Math.floor(rnd() * n);
  const pick = (a) => a[int(a.length)];
  const strs = ["a", "b", "user", "users", "item", "", "é", "x\u0000y",
    "long".repeat(20), "k"];
  const part = () => {
    const r = rnd();
    if (r < 0.55) return pick(strs) + (rnd() < 0.5 ? int(50) : "");
    if (r < 0.8) return int(2000) - 1000;
    if (r < 0.9) return rnd() * 1e6 - 5e5;
    if (r < 0.95) return rnd() < 0.5;
    return int(2 ** 40);
  };
  const value = () => {
    const r = rnd();
    if (r < 0.2) return int(1000);
    if (r < 0.4) return pick(strs).repeat(int(30));
    if (r < 0.5) return null;
    if (r < 0.6) return rnd() < 0.5;
    if (r < 0.8) return { a: int(10), b: [pick(strs), null, rnd()] };
    if (r < 0.9) return rnd() * 1e9;
    return [int(5), { z: pick(strs) }];
  };
  const peers = ["p", "q", "peer-" + int(5), "é" + int(3)];
  if (int(4) === 0) {
    for (let i = 0; i < 60; i++) {
      peers.push("device-" + i + "-" + "ab".repeat(int(20)));
    }
  }
  const flock = new Flock(pick(peers));
  const ops = pick([1, 3, 10, 40, 200, 1500, 3000]);
  const shape = int(4);
  let t = pick([0, 50, 1000, 8000, 1000 + int(1e6), int(1e6) * 1e6,
    1765000000000 + int(1e9)]);
  for (let i = 0; i < ops; i++) {
    if (rnd() < 0.1) flock.setPeerId(pick(peers));
    let key;
    if (shape === 0) key = [pick(strs) + int(ops)];
    else if (shape === 1) key = [pick(strs), int(ops)];
    else if (shape === 2) key = Array.from({ length: int(5) }, part);
    else key = [pick(["a", "b"]), pick(strs) + int(ops), int(3)];
    t += pick([0, 0, 1, 5, -3, 1000, 64, 70, 8192]);
    const r = rnd();
    if (r < 0.15) flock.delete(key, t);
    else if (r < 0.3) {
      const metadata = { m: int(9), s: pick(strs) };
      flock.putWithMeta(key, value(), { metadata, now: t });
    } else flock.put(key, value(), t);
  }
  return flock;
}
```

A reader is checked by decoding `generate(Flock, s).exportFile()` and
comparing the result with that document's `exportJson()`. The SHA-256 of the
1,500 exports for seeds 1 to 1500, concatenated in order, is in
[E-SF24](evidence.md#e-sf24).

The probe scripts, the independent readers and the files themselves are not
part of this repository. Each row of the evidence index states its input in
full, with one exception that the index marks: the first run of the second
reader ([E-SF28](evidence.md#e-sf28)), whose files were not kept and on which
no finding rests.
