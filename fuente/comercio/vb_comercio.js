/* qrcode-generator · (c) 2009 Kazuhiko Arase · MIT */
var qrcode = function() {
/**
* qrcode
* @param typeNumber 1 to 40
* @param errorCorrectionLevel 'L','M','Q','H'
*/
var qrcode = function(typeNumber, errorCorrectionLevel) {
var PAD0 = 0xEC;
var PAD1 = 0x11;
var _typeNumber = typeNumber;
var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
var _modules = null;
var _moduleCount = 0;
var _dataCache = null;
var _dataList = [];
var _this = {};
var makeImpl = function(test, maskPattern) {
_moduleCount = _typeNumber * 4 + 17;
_modules = function(moduleCount) {
var modules = new Array(moduleCount);
for (var row = 0; row < moduleCount; row += 1) {
modules[row] = new Array(moduleCount);
for (var col = 0; col < moduleCount; col += 1) {
modules[row][col] = null;
}
}
return modules;
}(_moduleCount);
setupPositionProbePattern(0, 0);
setupPositionProbePattern(_moduleCount - 7, 0);
setupPositionProbePattern(0, _moduleCount - 7);
setupPositionAdjustPattern();
setupTimingPattern();
setupTypeInfo(test, maskPattern);
if (_typeNumber >= 7) {
setupTypeNumber(test);
}
if (_dataCache == null) {
_dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
}
mapData(_dataCache, maskPattern);
};
var setupPositionProbePattern = function(row, col) {
for (var r = -1; r <= 7; r += 1) {
if (row + r <= -1 || _moduleCount <= row + r) continue;
for (var c = -1; c <= 7; c += 1) {
if (col + c <= -1 || _moduleCount <= col + c) continue;
if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
|| (0 <= c && c <= 6 && (r == 0 || r == 6) )
|| (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
_modules[row + r][col + c] = true;
} else {
_modules[row + r][col + c] = false;
}
}
}
};
var getBestMaskPattern = function() {
var minLostPoint = 0;
var pattern = 0;
for (var i = 0; i < 8; i += 1) {
makeImpl(true, i);
var lostPoint = QRUtil.getLostPoint(_this);
if (i == 0 || minLostPoint > lostPoint) {
minLostPoint = lostPoint;
pattern = i;
}
}
return pattern;
};
var setupTimingPattern = function() {
for (var r = 8; r < _moduleCount - 8; r += 1) {
if (_modules[r][6] != null) {
continue;
}
_modules[r][6] = (r % 2 == 0);
}
for (var c = 8; c < _moduleCount - 8; c += 1) {
if (_modules[6][c] != null) {
continue;
}
_modules[6][c] = (c % 2 == 0);
}
};
var setupPositionAdjustPattern = function() {
var pos = QRUtil.getPatternPosition(_typeNumber);
for (var i = 0; i < pos.length; i += 1) {
for (var j = 0; j < pos.length; j += 1) {
var row = pos[i];
var col = pos[j];
if (_modules[row][col] != null) {
continue;
}
for (var r = -2; r <= 2; r += 1) {
for (var c = -2; c <= 2; c += 1) {
if (r == -2 || r == 2 || c == -2 || c == 2
|| (r == 0 && c == 0) ) {
_modules[row + r][col + c] = true;
} else {
_modules[row + r][col + c] = false;
}
}
}
}
}
};
var setupTypeNumber = function(test) {
var bits = QRUtil.getBCHTypeNumber(_typeNumber);
for (var i = 0; i < 18; i += 1) {
var mod = (!test && ( (bits >> i) & 1) == 1);
_modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
}
for (var i = 0; i < 18; i += 1) {
var mod = (!test && ( (bits >> i) & 1) == 1);
_modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
}
};
var setupTypeInfo = function(test, maskPattern) {
var data = (_errorCorrectionLevel << 3) | maskPattern;
var bits = QRUtil.getBCHTypeInfo(data);
for (var i = 0; i < 15; i += 1) {
var mod = (!test && ( (bits >> i) & 1) == 1);
if (i < 6) {
_modules[i][8] = mod;
} else if (i < 8) {
_modules[i + 1][8] = mod;
} else {
_modules[_moduleCount - 15 + i][8] = mod;
}
}
for (var i = 0; i < 15; i += 1) {
var mod = (!test && ( (bits >> i) & 1) == 1);
if (i < 8) {
_modules[8][_moduleCount - i - 1] = mod;
} else if (i < 9) {
_modules[8][15 - i - 1 + 1] = mod;
} else {
_modules[8][15 - i - 1] = mod;
}
}
_modules[_moduleCount - 8][8] = (!test);
};
var mapData = function(data, maskPattern) {
var inc = -1;
var row = _moduleCount - 1;
var bitIndex = 7;
var byteIndex = 0;
var maskFunc = QRUtil.getMaskFunction(maskPattern);
for (var col = _moduleCount - 1; col > 0; col -= 2) {
if (col == 6) col -= 1;
while (true) {
for (var c = 0; c < 2; c += 1) {
if (_modules[row][col - c] == null) {
var dark = false;
if (byteIndex < data.length) {
dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
}
var mask = maskFunc(row, col - c);
if (mask) {
dark = !dark;
}
_modules[row][col - c] = dark;
bitIndex -= 1;
if (bitIndex == -1) {
byteIndex += 1;
bitIndex = 7;
}
}
}
row += inc;
if (row < 0 || _moduleCount <= row) {
row -= inc;
inc = -inc;
break;
}
}
}
};
var createBytes = function(buffer, rsBlocks) {
var offset = 0;
var maxDcCount = 0;
var maxEcCount = 0;
var dcdata = new Array(rsBlocks.length);
var ecdata = new Array(rsBlocks.length);
for (var r = 0; r < rsBlocks.length; r += 1) {
var dcCount = rsBlocks[r].dataCount;
var ecCount = rsBlocks[r].totalCount - dcCount;
maxDcCount = Math.max(maxDcCount, dcCount);
maxEcCount = Math.max(maxEcCount, ecCount);
dcdata[r] = new Array(dcCount);
for (var i = 0; i < dcdata[r].length; i += 1) {
dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
}
offset += dcCount;
var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
var modPoly = rawPoly.mod(rsPoly);
ecdata[r] = new Array(rsPoly.getLength() - 1);
for (var i = 0; i < ecdata[r].length; i += 1) {
var modIndex = i + modPoly.getLength() - ecdata[r].length;
ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
}
}
var totalCodeCount = 0;
for (var i = 0; i < rsBlocks.length; i += 1) {
totalCodeCount += rsBlocks[i].totalCount;
}
var data = new Array(totalCodeCount);
var index = 0;
for (var i = 0; i < maxDcCount; i += 1) {
for (var r = 0; r < rsBlocks.length; r += 1) {
if (i < dcdata[r].length) {
data[index] = dcdata[r][i];
index += 1;
}
}
}
for (var i = 0; i < maxEcCount; i += 1) {
for (var r = 0; r < rsBlocks.length; r += 1) {
if (i < ecdata[r].length) {
data[index] = ecdata[r][i];
index += 1;
}
}
}
return data;
};
var createData = function(typeNumber, errorCorrectionLevel, dataList) {
var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);
var buffer = qrBitBuffer();
for (var i = 0; i < dataList.length; i += 1) {
var data = dataList[i];
buffer.put(data.getMode(), 4);
buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
data.write(buffer);
}
var totalDataCount = 0;
for (var i = 0; i < rsBlocks.length; i += 1) {
totalDataCount += rsBlocks[i].dataCount;
}
if (buffer.getLengthInBits() > totalDataCount * 8) {
throw 'code length overflow. ('
+ buffer.getLengthInBits()
+ '>'
+ totalDataCount * 8
+ ')';
}
if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
buffer.put(0, 4);
}
while (buffer.getLengthInBits() % 8 != 0) {
buffer.putBit(false);
}
while (true) {
if (buffer.getLengthInBits() >= totalDataCount * 8) {
break;
}
buffer.put(PAD0, 8);
if (buffer.getLengthInBits() >= totalDataCount * 8) {
break;
}
buffer.put(PAD1, 8);
}
return createBytes(buffer, rsBlocks);
};
_this.addData = function(data, mode) {
mode = mode || 'Byte';
var newData = null;
switch(mode) {
case 'Numeric' :
newData = qrNumber(data);
break;
case 'Alphanumeric' :
newData = qrAlphaNum(data);
break;
case 'Byte' :
newData = qr8BitByte(data);
break;
case 'Kanji' :
newData = qrKanji(data);
break;
default :
throw 'mode:' + mode;
}
_dataList.push(newData);
_dataCache = null;
};
_this.isDark = function(row, col) {
if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
throw row + ',' + col;
}
return _modules[row][col];
};
_this.getModuleCount = function() {
return _moduleCount;
};
_this.make = function() {
if (_typeNumber < 1) {
var typeNumber = 1;
for (; typeNumber < 40; typeNumber++) {
var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
var buffer = qrBitBuffer();
for (var i = 0; i < _dataList.length; i++) {
var data = _dataList[i];
buffer.put(data.getMode(), 4);
buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
data.write(buffer);
}
var totalDataCount = 0;
for (var i = 0; i < rsBlocks.length; i++) {
totalDataCount += rsBlocks[i].dataCount;
}
if (buffer.getLengthInBits() <= totalDataCount * 8) {
break;
}
}
_typeNumber = typeNumber;
}
makeImpl(false, getBestMaskPattern() );
};
_this.createTableTag = function(cellSize, margin) {
cellSize = cellSize || 2;
margin = (typeof margin == 'undefined')? cellSize * 4 : margin;
var qrHtml = '';
qrHtml += '<table style="';
qrHtml += ' border-width: 0px; border-style: none;';
qrHtml += ' border-collapse: collapse;';
qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
qrHtml += '">';
qrHtml += '<tbody>';
for (var r = 0; r < _this.getModuleCount(); r += 1) {
qrHtml += '<tr>';
for (var c = 0; c < _this.getModuleCount(); c += 1) {
qrHtml += '<td style="';
qrHtml += ' border-width: 0px; border-style: none;';
qrHtml += ' border-collapse: collapse;';
qrHtml += ' padding: 0px; margin: 0px;';
qrHtml += ' width: ' + cellSize + 'px;';
qrHtml += ' height: ' + cellSize + 'px;';
qrHtml += ' background-color: ';
qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
qrHtml += ';';
qrHtml += '"/>';
}
qrHtml += '</tr>';
}
qrHtml += '</tbody>';
qrHtml += '</table>';
return qrHtml;
};
_this.createSvgTag = function(cellSize, margin, alt, title) {
var opts = {};
if (typeof arguments[0] == 'object') {
opts = arguments[0];
cellSize = opts.cellSize;
margin = opts.margin;
alt = opts.alt;
title = opts.title;
}
cellSize = cellSize || 2;
margin = (typeof margin == 'undefined')? cellSize * 4 : margin;
alt = (typeof alt === 'string') ? {text: alt} : alt || {};
alt.text = alt.text || null;
alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;
title = (typeof title === 'string') ? {text: title} : title || {};
title.text = title.text || null;
title.id = (title.text) ? title.id || 'qrcode-title' : null;
var size = _this.getModuleCount() * cellSize + margin * 2;
var c, mc, r, mr, qrSvg='', rect;
rect = 'l' + cellSize + ',0 0,' + cellSize +
' -' + cellSize + ',0 0,-' + cellSize + 'z ';
qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
qrSvg += ' preserveAspectRatio="xMinYMin meet"';
qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
qrSvg += '>';
qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
escapeXml(title.text) + '</title>' : '';
qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
escapeXml(alt.text) + '</description>' : '';
qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
qrSvg += '<path d="';
for (r = 0; r < _this.getModuleCount(); r += 1) {
mr = r * cellSize + margin;
for (c = 0; c < _this.getModuleCount(); c += 1) {
if (_this.isDark(r, c) ) {
mc = c*cellSize+margin;
qrSvg += 'M' + mc + ',' + mr + rect;
}
}
}
qrSvg += '" stroke="transparent" fill="black"/>';
qrSvg += '</svg>';
return qrSvg;
};
_this.createDataURL = function(cellSize, margin) {
cellSize = cellSize || 2;
margin = (typeof margin == 'undefined')? cellSize * 4 : margin;
var size = _this.getModuleCount() * cellSize + margin * 2;
var min = margin;
var max = size - margin;
return createDataURL(size, size, function(x, y) {
if (min <= x && x < max && min <= y && y < max) {
var c = Math.floor( (x - min) / cellSize);
var r = Math.floor( (y - min) / cellSize);
return _this.isDark(r, c)? 0 : 1;
} else {
return 1;
}
} );
};
_this.createImgTag = function(cellSize, margin, alt) {
cellSize = cellSize || 2;
margin = (typeof margin == 'undefined')? cellSize * 4 : margin;
var size = _this.getModuleCount() * cellSize + margin * 2;
var img = '';
img += '<img';
img += '\u0020src="';
img += _this.createDataURL(cellSize, margin);
img += '"';
img += '\u0020width="';
img += size;
img += '"';
img += '\u0020height="';
img += size;
img += '"';
if (alt) {
img += '\u0020alt="';
img += escapeXml(alt);
img += '"';
}
img += '/>';
return img;
};
var escapeXml = function(s) {
var escaped = '';
for (var i = 0; i < s.length; i += 1) {
var c = s.charAt(i);
switch(c) {
case '<': escaped += '&lt;'; break;
case '>': escaped += '&gt;'; break;
case '&': escaped += '&amp;'; break;
case '"': escaped += '&quot;'; break;
default : escaped += c; break;
}
}
return escaped;
};
var _createHalfASCII = function(margin) {
var cellSize = 1;
margin = (typeof margin == 'undefined')? cellSize * 2 : margin;
var size = _this.getModuleCount() * cellSize + margin * 2;
var min = margin;
var max = size - margin;
var y, x, r1, r2, p;
var blocks = {
'██': '█',
'█ ': '▀',
' █': '▄',
'  ': ' '
};
var blocksLastLineNoMargin = {
'██': '▀',
'█ ': '▀',
' █': ' ',
'  ': ' '
};
var ascii = '';
for (y = 0; y < size; y += 2) {
r1 = Math.floor((y - min) / cellSize);
r2 = Math.floor((y + 1 - min) / cellSize);
for (x = 0; x < size; x += 1) {
p = '█';
if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
p = ' ';
}
if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
p += ' ';
}
else {
p += '█';
}
ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
}
ascii += '\n';
}
if (size % 2 && margin > 0) {
return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
}
return ascii.substring(0, ascii.length-1);
};
_this.createASCII = function(cellSize, margin) {
cellSize = cellSize || 1;
if (cellSize < 2) {
return _createHalfASCII(margin);
}
cellSize -= 1;
margin = (typeof margin == 'undefined')? cellSize * 2 : margin;
var size = _this.getModuleCount() * cellSize + margin * 2;
var min = margin;
var max = size - margin;
var y, x, r, p;
var white = Array(cellSize+1).join('██');
var black = Array(cellSize+1).join('  ');
var ascii = '';
var line = '';
for (y = 0; y < size; y += 1) {
r = Math.floor( (y - min) / cellSize);
line = '';
for (x = 0; x < size; x += 1) {
p = 1;
if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
p = 0;
}
line += p ? white : black;
}
for (r = 0; r < cellSize; r += 1) {
ascii += line + '\n';
}
}
return ascii.substring(0, ascii.length-1);
};
_this.renderTo2dContext = function(context, cellSize) {
cellSize = cellSize || 2;
var length = _this.getModuleCount();
for (var row = 0; row < length; row++) {
for (var col = 0; col < length; col++) {
context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
}
}
}
return _this;
};
qrcode.stringToBytesFuncs = {
'default' : function(s) {
var bytes = [];
for (var i = 0; i < s.length; i += 1) {
var c = s.charCodeAt(i);
bytes.push(c & 0xff);
}
return bytes;
}
};
qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];
/**
* @param unicodeData base64 string of byte array.
* [16bit Unicode],[16bit Bytes], ...
* @param numChars
*/
qrcode.createStringToBytes = function(unicodeData, numChars) {
var unicodeMap = function() {
var bin = base64DecodeInputStream(unicodeData);
var read = function() {
var b = bin.read();
if (b == -1) throw 'eof';
return b;
};
var count = 0;
var unicodeMap = {};
while (true) {
var b0 = bin.read();
if (b0 == -1) break;
var b1 = read();
var b2 = read();
var b3 = read();
var k = String.fromCharCode( (b0 << 8) | b1);
var v = (b2 << 8) | b3;
unicodeMap[k] = v;
count += 1;
}
if (count != numChars) {
throw count + ' != ' + numChars;
}
return unicodeMap;
}();
var unknownChar = '?'.charCodeAt(0);
return function(s) {
var bytes = [];
for (var i = 0; i < s.length; i += 1) {
var c = s.charCodeAt(i);
if (c < 128) {
bytes.push(c);
} else {
var b = unicodeMap[s.charAt(i)];
if (typeof b == 'number') {
if ( (b & 0xff) == b) {
bytes.push(b);
} else {
bytes.push(b >>> 8);
bytes.push(b & 0xff);
}
} else {
bytes.push(unknownChar);
}
}
}
return bytes;
};
};
var QRMode = {
MODE_NUMBER :    1 << 0,
MODE_ALPHA_NUM : 1 << 1,
MODE_8BIT_BYTE : 1 << 2,
MODE_KANJI :     1 << 3
};
var QRErrorCorrectionLevel = {
L : 1,
M : 0,
Q : 3,
H : 2
};
var QRMaskPattern = {
PATTERN000 : 0,
PATTERN001 : 1,
PATTERN010 : 2,
PATTERN011 : 3,
PATTERN100 : 4,
PATTERN101 : 5,
PATTERN110 : 6,
PATTERN111 : 7
};
var QRUtil = function() {
var PATTERN_POSITION_TABLE = [
[],
[6, 18],
[6, 22],
[6, 26],
[6, 30],
[6, 34],
[6, 22, 38],
[6, 24, 42],
[6, 26, 46],
[6, 28, 50],
[6, 30, 54],
[6, 32, 58],
[6, 34, 62],
[6, 26, 46, 66],
[6, 26, 48, 70],
[6, 26, 50, 74],
[6, 30, 54, 78],
[6, 30, 56, 82],
[6, 30, 58, 86],
[6, 34, 62, 90],
[6, 28, 50, 72, 94],
[6, 26, 50, 74, 98],
[6, 30, 54, 78, 102],
[6, 28, 54, 80, 106],
[6, 32, 58, 84, 110],
[6, 30, 58, 86, 114],
[6, 34, 62, 90, 118],
[6, 26, 50, 74, 98, 122],
[6, 30, 54, 78, 102, 126],
[6, 26, 52, 78, 104, 130],
[6, 30, 56, 82, 108, 134],
[6, 34, 60, 86, 112, 138],
[6, 30, 58, 86, 114, 142],
[6, 34, 62, 90, 118, 146],
[6, 30, 54, 78, 102, 126, 150],
[6, 24, 50, 76, 102, 128, 154],
[6, 28, 54, 80, 106, 132, 158],
[6, 32, 58, 84, 110, 136, 162],
[6, 26, 54, 82, 110, 138, 166],
[6, 30, 58, 86, 114, 142, 170]
];
var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);
var _this = {};
var getBCHDigit = function(data) {
var digit = 0;
while (data != 0) {
digit += 1;
data >>>= 1;
}
return digit;
};
_this.getBCHTypeInfo = function(data) {
var d = data << 10;
while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
}
return ( (data << 10) | d) ^ G15_MASK;
};
_this.getBCHTypeNumber = function(data) {
var d = data << 12;
while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
}
return (data << 12) | d;
};
_this.getPatternPosition = function(typeNumber) {
return PATTERN_POSITION_TABLE[typeNumber - 1];
};
_this.getMaskFunction = function(maskPattern) {
switch (maskPattern) {
case QRMaskPattern.PATTERN000 :
return function(i, j) { return (i + j) % 2 == 0; };
case QRMaskPattern.PATTERN001 :
return function(i, j) { return i % 2 == 0; };
case QRMaskPattern.PATTERN010 :
return function(i, j) { return j % 3 == 0; };
case QRMaskPattern.PATTERN011 :
return function(i, j) { return (i + j) % 3 == 0; };
case QRMaskPattern.PATTERN100 :
return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
case QRMaskPattern.PATTERN101 :
return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
case QRMaskPattern.PATTERN110 :
return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
case QRMaskPattern.PATTERN111 :
return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };
default :
throw 'bad maskPattern:' + maskPattern;
}
};
_this.getErrorCorrectPolynomial = function(errorCorrectLength) {
var a = qrPolynomial([1], 0);
for (var i = 0; i < errorCorrectLength; i += 1) {
a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
}
return a;
};
_this.getLengthInBits = function(mode, type) {
if (1 <= type && type < 10) {
switch(mode) {
case QRMode.MODE_NUMBER    : return 10;
case QRMode.MODE_ALPHA_NUM : return 9;
case QRMode.MODE_8BIT_BYTE : return 8;
case QRMode.MODE_KANJI     : return 8;
default :
throw 'mode:' + mode;
}
} else if (type < 27) {
switch(mode) {
case QRMode.MODE_NUMBER    : return 12;
case QRMode.MODE_ALPHA_NUM : return 11;
case QRMode.MODE_8BIT_BYTE : return 16;
case QRMode.MODE_KANJI     : return 10;
default :
throw 'mode:' + mode;
}
} else if (type < 41) {
switch(mode) {
case QRMode.MODE_NUMBER    : return 14;
case QRMode.MODE_ALPHA_NUM : return 13;
case QRMode.MODE_8BIT_BYTE : return 16;
case QRMode.MODE_KANJI     : return 12;
default :
throw 'mode:' + mode;
}
} else {
throw 'type:' + type;
}
};
_this.getLostPoint = function(qrcode) {
var moduleCount = qrcode.getModuleCount();
var lostPoint = 0;
for (var row = 0; row < moduleCount; row += 1) {
for (var col = 0; col < moduleCount; col += 1) {
var sameCount = 0;
var dark = qrcode.isDark(row, col);
for (var r = -1; r <= 1; r += 1) {
if (row + r < 0 || moduleCount <= row + r) {
continue;
}
for (var c = -1; c <= 1; c += 1) {
if (col + c < 0 || moduleCount <= col + c) {
continue;
}
if (r == 0 && c == 0) {
continue;
}
if (dark == qrcode.isDark(row + r, col + c) ) {
sameCount += 1;
}
}
}
if (sameCount > 5) {
lostPoint += (3 + sameCount - 5);
}
}
};
for (var row = 0; row < moduleCount - 1; row += 1) {
for (var col = 0; col < moduleCount - 1; col += 1) {
var count = 0;
if (qrcode.isDark(row, col) ) count += 1;
if (qrcode.isDark(row + 1, col) ) count += 1;
if (qrcode.isDark(row, col + 1) ) count += 1;
if (qrcode.isDark(row + 1, col + 1) ) count += 1;
if (count == 0 || count == 4) {
lostPoint += 3;
}
}
}
for (var row = 0; row < moduleCount; row += 1) {
for (var col = 0; col < moduleCount - 6; col += 1) {
if (qrcode.isDark(row, col)
&& !qrcode.isDark(row, col + 1)
&&  qrcode.isDark(row, col + 2)
&&  qrcode.isDark(row, col + 3)
&&  qrcode.isDark(row, col + 4)
&& !qrcode.isDark(row, col + 5)
&&  qrcode.isDark(row, col + 6) ) {
lostPoint += 40;
}
}
}
for (var col = 0; col < moduleCount; col += 1) {
for (var row = 0; row < moduleCount - 6; row += 1) {
if (qrcode.isDark(row, col)
&& !qrcode.isDark(row + 1, col)
&&  qrcode.isDark(row + 2, col)
&&  qrcode.isDark(row + 3, col)
&&  qrcode.isDark(row + 4, col)
&& !qrcode.isDark(row + 5, col)
&&  qrcode.isDark(row + 6, col) ) {
lostPoint += 40;
}
}
}
var darkCount = 0;
for (var col = 0; col < moduleCount; col += 1) {
for (var row = 0; row < moduleCount; row += 1) {
if (qrcode.isDark(row, col) ) {
darkCount += 1;
}
}
}
var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
lostPoint += ratio * 10;
return lostPoint;
};
return _this;
}();
var QRMath = function() {
var EXP_TABLE = new Array(256);
var LOG_TABLE = new Array(256);
for (var i = 0; i < 8; i += 1) {
EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i += 1) {
EXP_TABLE[i] = EXP_TABLE[i - 4]
^ EXP_TABLE[i - 5]
^ EXP_TABLE[i - 6]
^ EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i += 1) {
LOG_TABLE[EXP_TABLE[i] ] = i;
}
var _this = {};
_this.glog = function(n) {
if (n < 1) {
throw 'glog(' + n + ')';
}
return LOG_TABLE[n];
};
_this.gexp = function(n) {
while (n < 0) {
n += 255;
}
while (n >= 256) {
n -= 255;
}
return EXP_TABLE[n];
};
return _this;
}();
function qrPolynomial(num, shift) {
if (typeof num.length == 'undefined') {
throw num.length + '/' + shift;
}
var _num = function() {
var offset = 0;
while (offset < num.length && num[offset] == 0) {
offset += 1;
}
var _num = new Array(num.length - offset + shift);
for (var i = 0; i < num.length - offset; i += 1) {
_num[i] = num[i + offset];
}
return _num;
}();
var _this = {};
_this.getAt = function(index) {
return _num[index];
};
_this.getLength = function() {
return _num.length;
};
_this.multiply = function(e) {
var num = new Array(_this.getLength() + e.getLength() - 1);
for (var i = 0; i < _this.getLength(); i += 1) {
for (var j = 0; j < e.getLength(); j += 1) {
num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
}
}
return qrPolynomial(num, 0);
};
_this.mod = function(e) {
if (_this.getLength() - e.getLength() < 0) {
return _this;
}
var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );
var num = new Array(_this.getLength() );
for (var i = 0; i < _this.getLength(); i += 1) {
num[i] = _this.getAt(i);
}
for (var i = 0; i < e.getLength(); i += 1) {
num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
}
return qrPolynomial(num, 0).mod(e);
};
return _this;
};
var QRRSBlock = function() {
var RS_BLOCK_TABLE = [
[1, 26, 19],
[1, 26, 16],
[1, 26, 13],
[1, 26, 9],
[1, 44, 34],
[1, 44, 28],
[1, 44, 22],
[1, 44, 16],
[1, 70, 55],
[1, 70, 44],
[2, 35, 17],
[2, 35, 13],
[1, 100, 80],
[2, 50, 32],
[2, 50, 24],
[4, 25, 9],
[1, 134, 108],
[2, 67, 43],
[2, 33, 15, 2, 34, 16],
[2, 33, 11, 2, 34, 12],
[2, 86, 68],
[4, 43, 27],
[4, 43, 19],
[4, 43, 15],
[2, 98, 78],
[4, 49, 31],
[2, 32, 14, 4, 33, 15],
[4, 39, 13, 1, 40, 14],
[2, 121, 97],
[2, 60, 38, 2, 61, 39],
[4, 40, 18, 2, 41, 19],
[4, 40, 14, 2, 41, 15],
[2, 146, 116],
[3, 58, 36, 2, 59, 37],
[4, 36, 16, 4, 37, 17],
[4, 36, 12, 4, 37, 13],
[2, 86, 68, 2, 87, 69],
[4, 69, 43, 1, 70, 44],
[6, 43, 19, 2, 44, 20],
[6, 43, 15, 2, 44, 16],
[4, 101, 81],
[1, 80, 50, 4, 81, 51],
[4, 50, 22, 4, 51, 23],
[3, 36, 12, 8, 37, 13],
[2, 116, 92, 2, 117, 93],
[6, 58, 36, 2, 59, 37],
[4, 46, 20, 6, 47, 21],
[7, 42, 14, 4, 43, 15],
[4, 133, 107],
[8, 59, 37, 1, 60, 38],
[8, 44, 20, 4, 45, 21],
[12, 33, 11, 4, 34, 12],
[3, 145, 115, 1, 146, 116],
[4, 64, 40, 5, 65, 41],
[11, 36, 16, 5, 37, 17],
[11, 36, 12, 5, 37, 13],
[5, 109, 87, 1, 110, 88],
[5, 65, 41, 5, 66, 42],
[5, 54, 24, 7, 55, 25],
[11, 36, 12, 7, 37, 13],
[5, 122, 98, 1, 123, 99],
[7, 73, 45, 3, 74, 46],
[15, 43, 19, 2, 44, 20],
[3, 45, 15, 13, 46, 16],
[1, 135, 107, 5, 136, 108],
[10, 74, 46, 1, 75, 47],
[1, 50, 22, 15, 51, 23],
[2, 42, 14, 17, 43, 15],
[5, 150, 120, 1, 151, 121],
[9, 69, 43, 4, 70, 44],
[17, 50, 22, 1, 51, 23],
[2, 42, 14, 19, 43, 15],
[3, 141, 113, 4, 142, 114],
[3, 70, 44, 11, 71, 45],
[17, 47, 21, 4, 48, 22],
[9, 39, 13, 16, 40, 14],
[3, 135, 107, 5, 136, 108],
[3, 67, 41, 13, 68, 42],
[15, 54, 24, 5, 55, 25],
[15, 43, 15, 10, 44, 16],
[4, 144, 116, 4, 145, 117],
[17, 68, 42],
[17, 50, 22, 6, 51, 23],
[19, 46, 16, 6, 47, 17],
[2, 139, 111, 7, 140, 112],
[17, 74, 46],
[7, 54, 24, 16, 55, 25],
[34, 37, 13],
[4, 151, 121, 5, 152, 122],
[4, 75, 47, 14, 76, 48],
[11, 54, 24, 14, 55, 25],
[16, 45, 15, 14, 46, 16],
[6, 147, 117, 4, 148, 118],
[6, 73, 45, 14, 74, 46],
[11, 54, 24, 16, 55, 25],
[30, 46, 16, 2, 47, 17],
[8, 132, 106, 4, 133, 107],
[8, 75, 47, 13, 76, 48],
[7, 54, 24, 22, 55, 25],
[22, 45, 15, 13, 46, 16],
[10, 142, 114, 2, 143, 115],
[19, 74, 46, 4, 75, 47],
[28, 50, 22, 6, 51, 23],
[33, 46, 16, 4, 47, 17],
[8, 152, 122, 4, 153, 123],
[22, 73, 45, 3, 74, 46],
[8, 53, 23, 26, 54, 24],
[12, 45, 15, 28, 46, 16],
[3, 147, 117, 10, 148, 118],
[3, 73, 45, 23, 74, 46],
[4, 54, 24, 31, 55, 25],
[11, 45, 15, 31, 46, 16],
[7, 146, 116, 7, 147, 117],
[21, 73, 45, 7, 74, 46],
[1, 53, 23, 37, 54, 24],
[19, 45, 15, 26, 46, 16],
[5, 145, 115, 10, 146, 116],
[19, 75, 47, 10, 76, 48],
[15, 54, 24, 25, 55, 25],
[23, 45, 15, 25, 46, 16],
[13, 145, 115, 3, 146, 116],
[2, 74, 46, 29, 75, 47],
[42, 54, 24, 1, 55, 25],
[23, 45, 15, 28, 46, 16],
[17, 145, 115],
[10, 74, 46, 23, 75, 47],
[10, 54, 24, 35, 55, 25],
[19, 45, 15, 35, 46, 16],
[17, 145, 115, 1, 146, 116],
[14, 74, 46, 21, 75, 47],
[29, 54, 24, 19, 55, 25],
[11, 45, 15, 46, 46, 16],
[13, 145, 115, 6, 146, 116],
[14, 74, 46, 23, 75, 47],
[44, 54, 24, 7, 55, 25],
[59, 46, 16, 1, 47, 17],
[12, 151, 121, 7, 152, 122],
[12, 75, 47, 26, 76, 48],
[39, 54, 24, 14, 55, 25],
[22, 45, 15, 41, 46, 16],
[6, 151, 121, 14, 152, 122],
[6, 75, 47, 34, 76, 48],
[46, 54, 24, 10, 55, 25],
[2, 45, 15, 64, 46, 16],
[17, 152, 122, 4, 153, 123],
[29, 74, 46, 14, 75, 47],
[49, 54, 24, 10, 55, 25],
[24, 45, 15, 46, 46, 16],
[4, 152, 122, 18, 153, 123],
[13, 74, 46, 32, 75, 47],
[48, 54, 24, 14, 55, 25],
[42, 45, 15, 32, 46, 16],
[20, 147, 117, 4, 148, 118],
[40, 75, 47, 7, 76, 48],
[43, 54, 24, 22, 55, 25],
[10, 45, 15, 67, 46, 16],
[19, 148, 118, 6, 149, 119],
[18, 75, 47, 31, 76, 48],
[34, 54, 24, 34, 55, 25],
[20, 45, 15, 61, 46, 16]
];
var qrRSBlock = function(totalCount, dataCount) {
var _this = {};
_this.totalCount = totalCount;
_this.dataCount = dataCount;
return _this;
};
var _this = {};
var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
switch(errorCorrectionLevel) {
case QRErrorCorrectionLevel.L :
return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
case QRErrorCorrectionLevel.M :
return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
case QRErrorCorrectionLevel.Q :
return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
case QRErrorCorrectionLevel.H :
return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
default :
return undefined;
}
};
_this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
if (typeof rsBlock == 'undefined') {
throw 'bad rs block @ typeNumber:' + typeNumber +
'/errorCorrectionLevel:' + errorCorrectionLevel;
}
var length = rsBlock.length / 3;
var list = [];
for (var i = 0; i < length; i += 1) {
var count = rsBlock[i * 3 + 0];
var totalCount = rsBlock[i * 3 + 1];
var dataCount = rsBlock[i * 3 + 2];
for (var j = 0; j < count; j += 1) {
list.push(qrRSBlock(totalCount, dataCount) );
}
}
return list;
};
return _this;
}();
var qrBitBuffer = function() {
var _buffer = [];
var _length = 0;
var _this = {};
_this.getBuffer = function() {
return _buffer;
};
_this.getAt = function(index) {
var bufIndex = Math.floor(index / 8);
return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
};
_this.put = function(num, length) {
for (var i = 0; i < length; i += 1) {
_this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
}
};
_this.getLengthInBits = function() {
return _length;
};
_this.putBit = function(bit) {
var bufIndex = Math.floor(_length / 8);
if (_buffer.length <= bufIndex) {
_buffer.push(0);
}
if (bit) {
_buffer[bufIndex] |= (0x80 >>> (_length % 8) );
}
_length += 1;
};
return _this;
};
var qrNumber = function(data) {
var _mode = QRMode.MODE_NUMBER;
var _data = data;
var _this = {};
_this.getMode = function() {
return _mode;
};
_this.getLength = function(buffer) {
return _data.length;
};
_this.write = function(buffer) {
var data = _data;
var i = 0;
while (i + 2 < data.length) {
buffer.put(strToNum(data.substring(i, i + 3) ), 10);
i += 3;
}
if (i < data.length) {
if (data.length - i == 1) {
buffer.put(strToNum(data.substring(i, i + 1) ), 4);
} else if (data.length - i == 2) {
buffer.put(strToNum(data.substring(i, i + 2) ), 7);
}
}
};
var strToNum = function(s) {
var num = 0;
for (var i = 0; i < s.length; i += 1) {
num = num * 10 + chatToNum(s.charAt(i) );
}
return num;
};
var chatToNum = function(c) {
if ('0' <= c && c <= '9') {
return c.charCodeAt(0) - '0'.charCodeAt(0);
}
throw 'illegal char :' + c;
};
return _this;
};
var qrAlphaNum = function(data) {
var _mode = QRMode.MODE_ALPHA_NUM;
var _data = data;
var _this = {};
_this.getMode = function() {
return _mode;
};
_this.getLength = function(buffer) {
return _data.length;
};
_this.write = function(buffer) {
var s = _data;
var i = 0;
while (i + 1 < s.length) {
buffer.put(
getCode(s.charAt(i) ) * 45 +
getCode(s.charAt(i + 1) ), 11);
i += 2;
}
if (i < s.length) {
buffer.put(getCode(s.charAt(i) ), 6);
}
};
var getCode = function(c) {
if ('0' <= c && c <= '9') {
return c.charCodeAt(0) - '0'.charCodeAt(0);
} else if ('A' <= c && c <= 'Z') {
return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
} else {
switch (c) {
case ' ' : return 36;
case '$' : return 37;
case '%' : return 38;
case '*' : return 39;
case '+' : return 40;
case '-' : return 41;
case '.' : return 42;
case '/' : return 43;
case ':' : return 44;
default :
throw 'illegal char :' + c;
}
}
};
return _this;
};
var qr8BitByte = function(data) {
var _mode = QRMode.MODE_8BIT_BYTE;
var _data = data;
var _bytes = qrcode.stringToBytes(data);
var _this = {};
_this.getMode = function() {
return _mode;
};
_this.getLength = function(buffer) {
return _bytes.length;
};
_this.write = function(buffer) {
for (var i = 0; i < _bytes.length; i += 1) {
buffer.put(_bytes[i], 8);
}
};
return _this;
};
var qrKanji = function(data) {
var _mode = QRMode.MODE_KANJI;
var _data = data;
var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
if (!stringToBytes) {
throw 'sjis not supported.';
}
!function(c, code) {
var test = stringToBytes(c);
if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
throw 'sjis not supported.';
}
}('\u53cb', 0x9746);
var _bytes = stringToBytes(data);
var _this = {};
_this.getMode = function() {
return _mode;
};
_this.getLength = function(buffer) {
return ~~(_bytes.length / 2);
};
_this.write = function(buffer) {
var data = _bytes;
var i = 0;
while (i + 1 < data.length) {
var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);
if (0x8140 <= c && c <= 0x9FFC) {
c -= 0x8140;
} else if (0xE040 <= c && c <= 0xEBBF) {
c -= 0xC140;
} else {
throw 'illegal char at ' + (i + 1) + '/' + c;
}
c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);
buffer.put(c, 13);
i += 2;
}
if (i < data.length) {
throw 'illegal char at ' + (i + 1);
}
};
return _this;
};
var byteArrayOutputStream = function() {
var _bytes = [];
var _this = {};
_this.writeByte = function(b) {
_bytes.push(b & 0xff);
};
_this.writeShort = function(i) {
_this.writeByte(i);
_this.writeByte(i >>> 8);
};
_this.writeBytes = function(b, off, len) {
off = off || 0;
len = len || b.length;
for (var i = 0; i < len; i += 1) {
_this.writeByte(b[i + off]);
}
};
_this.writeString = function(s) {
for (var i = 0; i < s.length; i += 1) {
_this.writeByte(s.charCodeAt(i) );
}
};
_this.toByteArray = function() {
return _bytes;
};
_this.toString = function() {
var s = '';
s += '[';
for (var i = 0; i < _bytes.length; i += 1) {
if (i > 0) {
s += ',';
}
s += _bytes[i];
}
s += ']';
return s;
};
return _this;
};
var base64EncodeOutputStream = function() {
var _buffer = 0;
var _buflen = 0;
var _length = 0;
var _base64 = '';
var _this = {};
var writeEncoded = function(b) {
_base64 += String.fromCharCode(encode(b & 0x3f) );
};
var encode = function(n) {
if (n < 0) {
} else if (n < 26) {
return 0x41 + n;
} else if (n < 52) {
return 0x61 + (n - 26);
} else if (n < 62) {
return 0x30 + (n - 52);
} else if (n == 62) {
return 0x2b;
} else if (n == 63) {
return 0x2f;
}
throw 'n:' + n;
};
_this.writeByte = function(n) {
_buffer = (_buffer << 8) | (n & 0xff);
_buflen += 8;
_length += 1;
while (_buflen >= 6) {
writeEncoded(_buffer >>> (_buflen - 6) );
_buflen -= 6;
}
};
_this.flush = function() {
if (_buflen > 0) {
writeEncoded(_buffer << (6 - _buflen) );
_buffer = 0;
_buflen = 0;
}
if (_length % 3 != 0) {
var padlen = 3 - _length % 3;
for (var i = 0; i < padlen; i += 1) {
_base64 += '=';
}
}
};
_this.toString = function() {
return _base64;
};
return _this;
};
var base64DecodeInputStream = function(str) {
var _str = str;
var _pos = 0;
var _buffer = 0;
var _buflen = 0;
var _this = {};
_this.read = function() {
while (_buflen < 8) {
if (_pos >= _str.length) {
if (_buflen == 0) {
return -1;
}
throw 'unexpected end of file./' + _buflen;
}
var c = _str.charAt(_pos);
_pos += 1;
if (c == '=') {
_buflen = 0;
return -1;
} else if (c.match(/^\s$/) ) {
continue;
}
_buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
_buflen += 6;
}
var n = (_buffer >>> (_buflen - 8) ) & 0xff;
_buflen -= 8;
return n;
};
var decode = function(c) {
if (0x41 <= c && c <= 0x5a) {
return c - 0x41;
} else if (0x61 <= c && c <= 0x7a) {
return c - 0x61 + 26;
} else if (0x30 <= c && c <= 0x39) {
return c - 0x30 + 52;
} else if (c == 0x2b) {
return 62;
} else if (c == 0x2f) {
return 63;
} else {
throw 'c:' + c;
}
};
return _this;
};
var gifImage = function(width, height) {
var _width = width;
var _height = height;
var _data = new Array(width * height);
var _this = {};
_this.setPixel = function(x, y, pixel) {
_data[y * _width + x] = pixel;
};
_this.write = function(out) {
out.writeString('GIF87a');
out.writeShort(_width);
out.writeShort(_height);
out.writeByte(0x80); // 2bit
out.writeByte(0);
out.writeByte(0);
out.writeByte(0x00);
out.writeByte(0x00);
out.writeByte(0x00);
out.writeByte(0xff);
out.writeByte(0xff);
out.writeByte(0xff);
out.writeString(',');
out.writeShort(0);
out.writeShort(0);
out.writeShort(_width);
out.writeShort(_height);
out.writeByte(0);
var lzwMinCodeSize = 2;
var raster = getLZWRaster(lzwMinCodeSize);
out.writeByte(lzwMinCodeSize);
var offset = 0;
while (raster.length - offset > 255) {
out.writeByte(255);
out.writeBytes(raster, offset, 255);
offset += 255;
}
out.writeByte(raster.length - offset);
out.writeBytes(raster, offset, raster.length - offset);
out.writeByte(0x00);
out.writeString(';');
};
var bitOutputStream = function(out) {
var _out = out;
var _bitLength = 0;
var _bitBuffer = 0;
var _this = {};
_this.write = function(data, length) {
if ( (data >>> length) != 0) {
throw 'length over';
}
while (_bitLength + length >= 8) {
_out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
length -= (8 - _bitLength);
data >>>= (8 - _bitLength);
_bitBuffer = 0;
_bitLength = 0;
}
_bitBuffer = (data << _bitLength) | _bitBuffer;
_bitLength = _bitLength + length;
};
_this.flush = function() {
if (_bitLength > 0) {
_out.writeByte(_bitBuffer);
}
};
return _this;
};
var getLZWRaster = function(lzwMinCodeSize) {
var clearCode = 1 << lzwMinCodeSize;
var endCode = (1 << lzwMinCodeSize) + 1;
var bitLength = lzwMinCodeSize + 1;
var table = lzwTable();
for (var i = 0; i < clearCode; i += 1) {
table.add(String.fromCharCode(i) );
}
table.add(String.fromCharCode(clearCode) );
table.add(String.fromCharCode(endCode) );
var byteOut = byteArrayOutputStream();
var bitOut = bitOutputStream(byteOut);
bitOut.write(clearCode, bitLength);
var dataIndex = 0;
var s = String.fromCharCode(_data[dataIndex]);
dataIndex += 1;
while (dataIndex < _data.length) {
var c = String.fromCharCode(_data[dataIndex]);
dataIndex += 1;
if (table.contains(s + c) ) {
s = s + c;
} else {
bitOut.write(table.indexOf(s), bitLength);
if (table.size() < 0xfff) {
if (table.size() == (1 << bitLength) ) {
bitLength += 1;
}
table.add(s + c);
}
s = c;
}
}
bitOut.write(table.indexOf(s), bitLength);
bitOut.write(endCode, bitLength);
bitOut.flush();
return byteOut.toByteArray();
};
var lzwTable = function() {
var _map = {};
var _size = 0;
var _this = {};
_this.add = function(key) {
if (_this.contains(key) ) {
throw 'dup key:' + key;
}
_map[key] = _size;
_size += 1;
};
_this.size = function() {
return _size;
};
_this.indexOf = function(key) {
return _map[key];
};
_this.contains = function(key) {
return typeof _map[key] != 'undefined';
};
return _this;
};
return _this;
};
var createDataURL = function(width, height, getPixel) {
var gif = gifImage(width, height);
for (var y = 0; y < height; y += 1) {
for (var x = 0; x < width; x += 1) {
gif.setPixel(x, y, getPixel(x, y) );
}
}
var b = byteArrayOutputStream();
gif.write(b);
var base64 = base64EncodeOutputStream();
var bytes = b.toByteArray();
for (var i = 0; i < bytes.length; i += 1) {
base64.writeByte(bytes[i]);
}
base64.flush();
return 'data:image/gif;base64,' + base64;
};
return qrcode;
}();
/* ===== V27.46 · Vincular Business · Comercio (común a todas las demos) =====
   1) Pie fiscal de la web: razón social, CUIT, condición frente al IVA, domicilio, contacto y Data Fiscal (F. 960/D de ARCA) con su QR.
   2) Botón de arrepentimiento (Res. 424/2020): sin registrarse, con código de identificación al instante; el comercio lo ve en su panel.
   3) Aviso de transferencias: cuando entra una venta o cobro por transferencia / QR, el sistema confirma por voz y con notificación
      que la plata ya impactó, sin revisar la billetera. En la demo la acreditación es simulada (en el sistema del cliente se conecta
      con la cuenta de Mercado Pago u otra billetera por su API).
   4) Vender fraccionado (en las demos con Vender del Sistema VB): ¼, ½, ¾, otra fracción, por importe o unidades sueltas del envase.
   Configuración en window.VBCOM_CFG. Sólo agrega: no cambia cómo se cobra ni cómo se guardan los datos del sistema. */
(function(){
'use strict';
if(window.__vbcom)return;window.__vbcom=1;
const C=window.VBCOM_CFG||{};const L=C.legal||{};
const W=window;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pesos=n=>'$ '+Math.round(+n||0).toLocaleString('es-AR');
const waNum=s=>String(s||'').replace(/\D/g,'');
function qrSvg(text){try{const q=qrcode(0,'M');q.addData(String(text));q.make();const n=q.getModuleCount();let p='';
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))p+='M'+c+' '+r+'h1v1h-1z';
 return '<svg viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" shape-rendering="crispEdges" role="img" aria-label="Código QR de Data Fiscal"><rect x="-2" y="-2" width="'+(n+4)+'" height="'+(n+4)+'" fill="#fff"/><path d="'+p+'" fill="#000"/></svg>';}catch(e){return '';}}
const LS={get(k,d){try{const v=W.localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{W.localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const KEY=(C.key||location.pathname.replace(/[^a-z0-9]/gi,'').slice(-30)||'vb');
const K_ARR='vbcom_arr_'+KEY,K_TR='vbcom_tr_'+KEY,K_OPT='vbcom_opt_'+KEY;

/* ---------- 1 + 2) pie fiscal y arrepentimiento (en cualquier documento: la página o la tienda dentro del iframe) ---------- */
const LEG_CSS=`
.vbleg{all:revert;display:block;box-sizing:border-box;width:100%;margin:22px 0 0;padding:18px 16px 14px;border-top:1px solid rgba(127,127,127,.28);font-size:14px;line-height:1.45;font-family:inherit;color:inherit;background:transparent;text-align:left}
.vbleg *{box-sizing:border-box}
.vbleg-in{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;max-width:1180px;margin:0 auto}
.vbleg-data{flex:1 1 300px;display:flex;flex-direction:column;gap:2px;min-width:0}
.vbleg-data b{font-size:15px}
.vbleg-data span{opacity:.82}
.vbleg-data a{color:inherit;text-decoration:underline;text-underline-offset:2px}
.vbleg-df{display:flex;align-items:center;gap:10px;padding:6px 10px 6px 6px;border:1px solid rgba(127,127,127,.35);border-radius:12px;background:#fff;color:#111!important;text-decoration:none!important;flex:none}
.vbleg-df svg{width:72px;height:72px;display:block}
.vbleg-df b{display:block;font-size:13px;letter-spacing:.06em;color:#111!important}
.vbleg-df small{display:block;font-size:11px;color:#555!important}
.vbleg-df span{color:#111!important}
.vbleg-arr{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:10px 18px;border-radius:999px;border:2px solid currentColor;background:transparent;color:inherit;font:700 15px/1.1 inherit;cursor:pointer}
.vbleg-arr:hover,.vbleg-arr:focus-visible{background:rgba(127,127,127,.15)}
.vbleg-mini{max-width:1180px;margin:10px auto 0;font-size:12px;opacity:.65}
.vbleg{padding-bottom:76px!important}
.vbarr-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,20,.55);display:flex;align-items:center;justify-content:center;padding:14px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.vbarr{width:min(520px,100%);max-height:92vh;overflow:auto;background:#fff;color:#16181d;border-radius:18px;padding:20px 20px 16px;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.vbarr h3{margin:0 0 4px;font-size:20px}
.vbarr p{margin:6px 0}
.vbarr .mut{color:#5b6170;font-size:13px}
.vbarr label{display:block;margin:10px 0 0;font-weight:600;font-size:13px}
.vbarr input,.vbarr textarea{width:100%;margin-top:4px;padding:11px 12px;border:1px solid #c9ced8;border-radius:10px;font:inherit;color:#16181d;background:#fff}
.vbarr textarea{min-height:70px;resize:vertical}
.vbarr .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.vbarr .row>*{flex:1 1 150px}
.vbarr button{min-height:46px;border-radius:12px;border:1px solid #c9ced8;background:#f3f4f7;color:#16181d;font:700 15px inherit;cursor:pointer;padding:10px 14px}
.vbarr button.pri{background:#16181d;color:#fff;border-color:#16181d}
.vbarr .code{font:800 26px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;padding:12px;border:2px dashed #16181d;border-radius:12px;text-align:center;margin:10px 0}
.vbarr .warn{background:#fff6e5;border:1px solid #f0c674;border-radius:10px;padding:8px 10px;font-size:13px}
.vbarr .err{color:#b42318;font-size:13px;min-height:1em}
.vbarr .x{float:right;min-height:36px;padding:4px 12px}`;
function legalHTML(){const wa=waNum(L.wa);
 return '<section class="vbleg" data-vbleg="1" aria-label="Datos fiscales y de contacto"><div class="vbleg-in">'
  +'<div class="vbleg-data"><b>'+esc(L.razon||'Razón social')+'</b>'
  +'<span>CUIT '+esc(L.cuit||'')+(L.iva?' · '+esc(L.iva):'')+(L.iibb?' · IIBB '+esc(L.iibb):'')+'</span>'
  +(L.dom?'<span>'+esc(L.dom)+'</span>':'')
  +'<span>Contacto: '+(wa?'<a href="https://wa.me/'+wa+'" target="_blank" rel="noopener">WhatsApp '+esc(L.wa)+'</a>':'')+(L.email?(wa?' · ':'')+'<a href="mailto:'+esc(L.email)+'">'+esc(L.email)+'</a>':'')+(L.tel?' · Tel. '+esc(L.tel):'')+'</span></div>'
  +'<a class="vbleg-df" href="'+esc(L.dataFiscal||'https://www.arca.gob.ar/960/formulario-960/concepto.asp')+'" target="_blank" rel="noopener" title="Formulario 960/D · Data Fiscal de ARCA">'+qrSvg(L.dataFiscal||('https://www.arca.gob.ar/960/formulario-960/concepto.asp#'+String(L.cuit||'').replace(/\D/g,'')))+'<span><b>DATA FISCAL</b><small>F. 960/D · ARCA</small></span></a>'
  +'<button type="button" class="vbleg-arr" data-vbarr="1">↩️ Botón de arrepentimiento</button>'
  +'</div><p class="vbleg-mini">'+(L.demo!==false?'Datos fiscales de ejemplo de la demo: en la web de cada comercio van su razón social, su CUIT y el QR de Data Fiscal que entrega ARCA. ':'')+'Podés arrepentirte de tu compra dentro de los 10 días corridos desde que la recibiste o contrataste el servicio.</p></section>';}
function arrCode(){const d=new Date();const p=n=>String(n).padStart(2,'0');const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let r='';for(let i=0;i<5;i++)r+=A[Math.floor(Math.random()*A.length)];return 'ARR-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+r;}
function arrOpen(doc){const today=new Date();const iso=new Date(today.getTime()-today.getTimezoneOffset()*6e4).toISOString().slice(0,10);
 const ov=doc.createElement('div');ov.className='vbarr-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Botón de arrepentimiento');
 const close=()=>ov.remove();
 const form=()=>{ov.innerHTML='<div class="vbarr"><button type="button" class="x" data-x="1" aria-label="Cerrar">✕</button><h3>↩️ Botón de arrepentimiento</h3>'
  +'<p class="mut">Pedí la cancelación de tu compra o servicio dentro de los <b>10 días corridos</b> desde que lo recibiste o contrataste. No hace falta registrarte ni dar explicaciones.</p>'
  +'<label>Nombre y apellido<input id="vba-n" autocomplete="name" required></label>'
  +'<label>WhatsApp o correo para responderte<input id="vba-c" autocomplete="email" required placeholder="387 555 1234 o tu@correo.com"></label>'
  +'<label>N.º de pedido, ticket o factura (si lo tenés)<input id="vba-p" placeholder="Ej.: 1-2045"></label>'
  +'<label>Fecha en que lo recibiste o contrataste<input id="vba-f" type="date" value="'+iso+'" max="'+iso+'"></label>'
  +'<label>¿Qué querés cancelar? (opcional)<textarea id="vba-m" placeholder="Producto o servicio"></textarea></label>'
  +'<p class="err" id="vba-e" role="alert"></p>'
  +'<div class="row"><button type="button" data-x="1">Cancelar</button><button type="button" class="pri" data-go="1">Enviar pedido de arrepentimiento</button></div></div>';
  setTimeout(()=>{const i=ov.querySelector('#vba-n');i&&i.focus();},30);};
 const done=(it,late)=>{const wa=waNum(L.wa);const txt='Botón de arrepentimiento · Código '+it.code+'\nNombre: '+it.nombre+'\nContacto: '+it.contacto+(it.pedido?'\nPedido: '+it.pedido:'')+'\nFecha de compra: '+it.fecha.split('-').reverse().join('/')+(it.motivo?'\nCancelar: '+it.motivo:'');
  ov.innerHTML='<div class="vbarr"><button type="button" class="x" data-x="1" aria-label="Cerrar">✕</button><h3>✅ Recibimos tu pedido</h3>'
  +'<p>Tu código de identificación de arrepentimiento es:</p><div class="code">'+esc(it.code)+'</div>'
  +'<p class="mut">Guardalo. '+esc(L.razon||'El comercio')+' te lo confirma por el mismo medio dentro de las 24 horas y te indica cómo devolver el producto. Los gastos de devolución son a cargo del comercio.</p>'
  +(late?'<p class="warn">Pasaron más de 10 días desde la fecha que indicaste. Igual queda registrado y el comercio lo revisa.</p>':'')
  +'<div class="row">'+(wa?'<button type="button" class="pri" data-wa="1">Enviar por WhatsApp</button>':'')+'<button type="button" data-cp="1">Copiar código</button><button type="button" data-x="1">Listo</button></div></div>';
  ov.querySelector('[data-wa]')&&ov.querySelector('[data-wa]').addEventListener('click',()=>W.open('https://wa.me/'+wa+'?text='+encodeURIComponent(txt),'_blank'));
  ov.querySelector('[data-cp]').addEventListener('click',e=>{try{(doc.defaultView||W).navigator.clipboard.writeText(it.code);e.target.textContent='Copiado ✓';}catch(x){}});};
 ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-x]'))return close();
  if(e.target.closest('[data-go]')){const g=id=>(ov.querySelector(id).value||'').trim();const n=g('#vba-n'),c=g('#vba-c'),f=g('#vba-f')||iso;const er=ov.querySelector('#vba-e');
   if(n.length<3){er.textContent='Escribí tu nombre y apellido.';return;}if(!/@|\d{6,}/.test(c.replace(/\s/g,''))){er.textContent='Dejanos un WhatsApp o un correo para responderte.';return;}
   const dias=Math.floor((Date.parse(iso)-Date.parse(f))/864e5);
   const it={code:arrCode(),ts:Date.now(),nombre:n,contacto:c,pedido:g('#vba-p'),fecha:f,motivo:g('#vba-m'),estado:'Recibido',dias};
   const all=LS.get(K_ARR,[]);all.unshift(it);LS.set(K_ARR,all.slice(0,200));
   try{W.dispatchEvent(new CustomEvent('vbcom:arrep',{detail:it}));}catch(x){}
   done(it,dias>10);}});
 ov.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 form();doc.body.appendChild(ov);}
function legalMount(doc,target){try{if(!doc||!doc.body)return;
 if(!doc.getElementById('vbleg-css')){const st=doc.createElement('style');st.id='vbleg-css';st.textContent=LEG_CSS;(doc.head||doc.body).appendChild(st);}
 if(!doc.__vbarrH){doc.__vbarrH=1;doc.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-vbarr],[data-v3="arrep"],#arrep-btn,.arrep-btn');if(!t)return;e.preventDefault();e.stopImmediatePropagation();arrOpen(doc);},true);}
 if(doc.querySelector('[data-vbleg]'))return;
 let host=target||null;
 if(!host){const vis=e=>e.offsetParent!==null||e.getClientRects().length;const fs=[...doc.querySelectorAll('footer')].filter(vis);host=fs[fs.length-1]||null;if(!host){const ms=[...doc.querySelectorAll('main')].filter(vis);host=ms[ms.length-1]||null;}}
 if(!host)host=doc.body;
 host.insertAdjacentHTML('beforeend',legalHTML());}catch(e){}}
/* montaje: en esta página (si tiene parte pública) y en las tiendas / menús públicos dentro de iframes del mismo origen */
function legalTick(){
 try{if(C.legalHere){const t=C.legalHere();if(t)legalMount(document,t===true?null:t);}}catch(e){}
 if(C.legalIframes!==false)document.querySelectorAll('iframe').forEach(f=>{try{const d=f.contentDocument;if(!d||!d.body||d.body.childElementCount<2)return;if(d.querySelector('[data-vbleg]'))return;
  const txt=(d.body.innerText||'').length;if(txt<200)return;legalMount(d,C.legalIframeTarget?C.legalIframeTarget(d):null);}catch(e){}});}
if(L.razon){setInterval(legalTick,1200);setTimeout(legalTick,400);}
W.VBCOM={arrOpen:()=>arrOpen(document),legalMount};

/* ---------- 3) aviso de transferencias acreditadas (sólo en el panel) ---------- */
const T=C.cobros||{};
const opt=Object.assign({voz:true,notif:false,bill:T.billetera||'Mercado Pago'},LS.get(K_OPT,{}));
const saveOpt=()=>LS.set(K_OPT,opt);
const TR_RE=/transf|mercado ?pago|\bmp\b|\bqr\b|billetera|cvu|alias|ual[aá]|naranja|cuenta ?dni|modo/i;
const PAN_CSS=`
#vbc-fab{position:fixed;right:var(--vbc-r,14px);bottom:var(--vbc-b,150px);z-index:2147482000;display:none;align-items:center;gap:6px;min-height:46px;padding:0 14px 0 12px;border-radius:999px;border:0;background:#0f9d58;color:#fff;font:700 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.25);cursor:pointer}
#vbc-fab.on{display:inline-flex}#vbc-fab .b{min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#fff;color:#0f9d58;display:inline-grid;place-items:center;font-size:12px}
#vbc-fab .b:empty{display:none}
@media(max-width:900px){#vbc-fab{bottom:var(--vbc-bm,200px);right:10px;padding:0 12px}#vbc-fab .t{display:none}}
#vbc-pan{position:fixed;right:var(--vbc-r,14px);bottom:calc(var(--vbc-b,150px) + 56px);z-index:2147482001;width:min(430px,calc(100vw - 28px));max-height:min(640px,calc(100vh - var(--vbc-b,150px) - 80px));display:none;flex-direction:column;background:#fff;color:#16181d;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.35);font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden}
#vbc-pan.on{display:flex}@media(max-width:900px){#vbc-pan{bottom:calc(var(--vbc-bm,200px) + 54px);right:10px;max-height:calc(100vh - var(--vbc-bm,200px) - 70px)}}
#vbc-pan,#vbc-pan *,#vbc-fab,.vbc-t,.vbc-t *{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:normal;text-transform:none}
#vbc-pan h3{font-weight:800!important}
#vbc-pan input[type=checkbox]{appearance:auto!important;-webkit-appearance:checkbox!important;width:18px!important;height:18px!important;min-height:0!important;margin:0!important;padding:0!important;flex:none}
#vbc-pan .opts label{display:inline-flex!important;flex-direction:row!important;align-items:center!important;gap:6px!important;margin:0!important;font-size:13px!important;font-weight:600!important;width:auto!important}
#vbc-pan select{width:auto!important;min-height:32px!important;padding:2px 6px!important;font-size:13px!important;border-radius:8px!important;border:1px solid #d8dce4!important;background:#fff!important;color:#16181d!important}
#vbc-pan header{padding:14px 16px 8px;border-bottom:1px solid #eceef2}
#vbc-pan h3{margin:0;font-size:17px}#vbc-pan .mut{color:#5b6170;font-size:12.5px}
#vbc-pan .tabs{display:flex;gap:6px;margin-top:10px}#vbc-pan .tabs button{flex:1;min-height:36px;border-radius:10px;border:1px solid #d8dce4;background:#f5f6f8;font:600 13px inherit;cursor:pointer;color:#16181d}
#vbc-pan .tabs button.on{background:#16181d;color:#fff;border-color:#16181d}
#vbc-pan .opts{display:flex;flex-wrap:wrap;gap:8px 14px;padding:8px 16px;border-bottom:1px solid #eceef2;font-size:13px}
#vbc-pan .opts label{display:inline-flex;align-items:center;gap:6px;cursor:pointer}
#vbc-pan .lst{overflow:auto;padding:6px 10px 10px;flex:1}
#vbc-pan .it{display:flex;gap:10px;align-items:flex-start;padding:10px 8px;border-bottom:1px solid #f0f1f4}
#vbc-pan .it .ic{font-size:22px;line-height:1}#vbc-pan .it .m{font-weight:800;font-size:16px}
#vbc-pan .it .s{flex:1;min-width:0}#vbc-pan .pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:700}
#vbc-pan .ok{background:#e3f6ea;color:#0b6b3a}#vbc-pan .wait{background:#fff3d6;color:#8a5a00}#vbc-pan .new{background:#e8eefc;color:#1d3f9b}
#vbc-pan footer{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #eceef2}
#vbc-pan footer button,#vbc-pan .it button{min-height:40px;border-radius:10px;border:1px solid #d8dce4;background:#f5f6f8;font:600 13px inherit;cursor:pointer;color:#16181d;padding:6px 10px}
#vbc-pan footer button.pri{background:#0f9d58;border-color:#0f9d58;color:#fff;flex:1}
#vbc-pan .empty{padding:26px 10px;text-align:center;color:#5b6170}
#vbc-toasts{position:fixed;right:14px;top:14px;z-index:2147482002;display:flex;flex-direction:column;gap:10px;pointer-events:none;width:min(380px,calc(100vw - 28px))}
.vbc-t{pointer-events:auto;display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:16px;background:#fff;color:#16181d;box-shadow:0 18px 40px rgba(0,0,0,.28);border-left:6px solid #0f9d58;font:14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;animation:vbcIn .25s ease-out}
.vbc-t.wait{border-left-color:#e0a100}.vbc-t .ic{font-size:30px;line-height:1}.vbc-t b{display:block;font-size:15px}.vbc-t .m{font-size:20px;font-weight:800}
.vbc-t button{margin-left:auto;border:0;background:transparent;font-size:18px;cursor:pointer;color:#5b6170}
@keyframes vbcIn{from{transform:translateY(-8px);opacity:0}to{transform:none;opacity:1}}`;
function panCss(){if(document.getElementById('vbc-css'))return;const s=document.createElement('style');s.id='vbc-css';s.textContent=PAN_CSS+(C.fabCss||'');document.head.appendChild(s);}
const TRS=LS.get(K_TR,[]);const saveTr=()=>LS.set(K_TR,TRS.slice(0,150));
const seen=new Set();let base=false;
function say(t){try{if(!opt.voz||!W.speechSynthesis)return;W.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='es-AR';const v=W.speechSynthesis.getVoices().find(x=>/^es/i.test(x.lang));if(v)u.voice=v;u.rate=1;W.speechSynthesis.speak(u);}catch(e){}}
function chime(){try{const A=W.AudioContext||W.webkitAudioContext;if(!A)return;const a=chime.c||(chime.c=new A());const t0=a.currentTime;[880,1320].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(0.0001,t0+i*.16);g.gain.exponentialRampToValueAtTime(0.18,t0+i*.16+.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+i*.16+.28);o.connect(g).connect(a.destination);o.start(t0+i*.16);o.stop(t0+i*.16+.3);});}catch(e){}}
function toast(html,cls,ms){let box=document.getElementById('vbc-toasts');if(!box){box=document.createElement('div');box.id='vbc-toasts';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box);}
 const t=document.createElement('div');t.className='vbc-t '+(cls||'');t.innerHTML=html+'<button type="button" aria-label="Cerrar">✕</button>';t.querySelector('button').onclick=()=>t.remove();box.appendChild(t);setTimeout(()=>t.remove(),ms||9000);return t;}
function notify(title,body){try{if(opt.notif&&'Notification' in W&&Notification.permission==='granted'){const n=new Notification(title,{body,tag:'vbc-'+Date.now(),icon:C.icon||undefined});setTimeout(()=>n.close(),12000);}}catch(e){}}
function speakMoney(n){n=Math.round(+n||0);return n.toLocaleString('es-AR')+' pesos';}
function credit(it){it.estado='acreditada';it.okTs=Date.now();it.op=it.op||((opt.bill||'MP').replace(/[^A-Z]/g,'').slice(0,2)||'OP')+'-'+String(Date.now()).slice(-10);saveTr();panPaint();
 const who=it.de&&!/consumidor|mostrador|an[oó]nimo|cliente final/i.test(it.de)?' de '+it.de:'';
 toast('<span class="ic">✅</span><div><b>Transferencia aprobada · ya impactó</b><span class="m">'+esc(pesos(it.monto))+'</span><div>'+(it.de?esc(it.de)+' · ':'')+esc(opt.bill)+(it.ref?' · '+esc(it.ref):'')+'</div></div>','',11000);
 chime();setTimeout(()=>say('Transferencia aprobada. Entraron '+speakMoney(it.monto)+who+'. Ya impactó en '+opt.bill+'.'),380);
 notify('✅ Transferencia aprobada · '+pesos(it.monto),(it.de?it.de+' · ':'')+'ya impactó en '+opt.bill+(it.ref?' · '+it.ref:''));}
function track(it){if(!it||!(+it.monto>0))return;if(TRS.some(x=>x.id===it.id))return;it.estado='verificando';it.ts=it.ts||Date.now();TRS.unshift(it);saveTr();panPaint();
 toast('<span class="ic">⏳</span><div><b>Verificando transferencia…</b><span class="m">'+esc(pesos(it.monto))+'</span><div>'+(it.de?esc(it.de)+' · ':'')+'consultando '+esc(opt.bill)+'</div></div>','wait',4200);
 setTimeout(()=>credit(it),3800+Math.random()*2600);}
function scanList(){try{return (T.source&&T.source())||[];}catch(e){return [];}}
function poll(){if(!T.source)return;const L2=scanList();if(!base){L2.forEach(x=>seen.add(x.id));base=true;return;}
 L2.forEach(x=>{if(seen.has(x.id))return;seen.add(x.id);if(TR_RE.test(String(x.medio||'')))track(x);});}
/* lector genérico: recorre el estado del sistema buscando cobros con medio de pago y monto */
W.VBCOM_SCAN=function(root,opts){opts=opts||{};const out=[],vis=new WeakSet();const AM=['monto','importe','total','amount','a','pagado'];const NM=['cliente','cliN','nombre','de','titular','name','custName','socio','pagador','concepto','con'];
 (function walk(o,d,path){if(!o||typeof o!=='object'||vis.has(o)||d>7)return;vis.add(o);
  if(Array.isArray(o)){const n=o.length;for(let i=0;i<n;i++){if(i>=150&&i<n-150)continue;walk(o[i],d+1,path+'.'+(o[i]&&o[i].id||i));}return;}
  const md=o.medio||o.method||o.m||o.metodo||o.forma;if(typeof md==='string'&&TR_RE.test(md)){let a=null;for(const k of AM)if(typeof o[k]==='number'&&o[k]>0){a=o[k];break;}
   if(a){let n='';for(const k of NM)if(typeof o[k]==='string'&&o[k].trim()){n=o[k];break;}out.push({id:path+'|'+(o.id||'')+'|'+a,monto:opts.cents?a/100:a,medio:md,de:n,ref:o.ref||o.n||o.num||''});}}
  for(const k in o){if(k==='__proto__')continue;const v=o[k];if(v&&typeof v==='object')walk(v,d+1,path+'.'+k);}})(root,0,'r');
 return out;};
/* panel */
let tab='tr';
function panPaint(){const p=document.getElementById('vbc-pan');const fab=document.getElementById('vbc-fab');if(fab){const n=TRS.filter(x=>x.estado==='acreditada'&&x.okTs>Date.now()-864e5).length;fab.querySelector('.b').textContent=n||'';}
 if(!p||!p.classList.contains('on'))return;const lst=p.querySelector('.lst');p.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 const hm=ts=>new Date(ts).toLocaleString('es-AR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 if(tab==='tr'){lst.innerHTML=TRS.length?TRS.map(x=>'<div class="it"><span class="ic">'+(x.estado==='acreditada'?'✅':'⏳')+'</span><div class="s"><div class="m">'+esc(pesos(x.monto))+'</div><div>'+esc([x.de,x.ref].filter(Boolean).join(' · ')||'Transferencia')+'</div><div class="mut">'+hm(x.okTs||x.ts)+' · '+esc(opt.bill)+(x.op?' · op. '+esc(x.op):'')+'</div></div><span class="pill '+(x.estado==='acreditada'?'ok':'wait')+'">'+(x.estado==='acreditada'?'Acreditada':'Verificando')+'</span></div>').join(''):'<div class="empty">Todavía no entraron transferencias.<br>Cobrá una venta con <b>transferencia</b> o <b>QR</b>, o tocá «Simular transferencia».</div>';}
 else{const A=LS.get(K_ARR,[]);const nx={'Recibido':'Código enviado','Código enviado':'Resuelto'};
  lst.innerHTML=A.length?A.map((x,i)=>'<div class="it"><span class="ic">↩️</span><div class="s"><b>'+esc(x.code)+'</b><div>'+esc(x.nombre)+' · '+esc(x.contacto)+'</div><div class="mut">'+hm(x.ts)+(x.pedido?' · pedido '+esc(x.pedido):'')+' · compra '+esc(String(x.fecha).split('-').reverse().join('/'))+(x.dias>10?' · fuera de plazo':'')+'</div>'+(x.motivo?'<div class="mut">'+esc(x.motivo)+'</div>':'')+'</div><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><span class="pill '+(x.estado==='Resuelto'?'ok':x.estado==='Recibido'?'new':'wait')+'">'+esc(x.estado)+'</span>'+(nx[x.estado]?'<button type="button" data-arrnx="'+i+'">'+(x.estado==='Recibido'?'Marcar código enviado':'Marcar resuelto')+'</button>':'')+'</div></div>').join(''):'<div class="empty">No hay pedidos de arrepentimiento.<br>Se cargan desde el botón del pie de la tienda.</div>';}}
function panOpen(on){const p=document.getElementById('vbc-pan');p.classList.toggle('on',on);if(on)panPaint();}
function panBuild(){if(document.getElementById('vbc-fab'))return;panCss();
 const fab=document.createElement('button');fab.id='vbc-fab';fab.type='button';fab.setAttribute('aria-label','Cobros por transferencia y avisos');fab.innerHTML='💸 <span class="t">Cobros</span><span class="b"></span>';document.body.appendChild(fab);
 const p=document.createElement('section');p.id='vbc-pan';p.setAttribute('aria-label','Cobros por transferencia');
 p.innerHTML='<header><h3>💸 Transferencias y avisos</h3><div class="mut">Te avisamos por voz y con una notificación apenas la plata impacta. No hace falta revisar la billetera.</div><div class="tabs"><button type="button" data-t="tr">Transferencias</button><button type="button" data-t="arr">Arrepentimientos</button></div></header>'
  +'<div class="opts"><label><input type="checkbox" data-o="voz"'+(opt.voz?' checked':'')+'> 🔊 Avisar por voz</label><label><input type="checkbox" data-o="notif"'+(opt.notif?' checked':'')+'> 🔔 Notificación en el equipo</label><label>Billetera <select data-o="bill">'+['Mercado Pago','Ualá','Naranja X','Cuenta DNI','MODO','Banco'].map(b=>'<option'+(b===opt.bill?' selected':'')+'>'+b+'</option>').join('')+'</select></label></div>'
  +'<div class="lst"></div><footer><button type="button" class="pri" data-sim="1">Simular transferencia</button><button type="button" data-x="1">Cerrar</button></footer>'
  +'<p class="mut" style="margin:0;padding:0 14px 10px">'+(C.demo!==false?'Demo: la acreditación se simula. En tu sistema se conecta con tu cuenta de '+esc(opt.bill)+' y avisa sólo cuando el dinero está acreditado.':'')+'</p>';
 document.body.appendChild(p);
 fab.onclick=()=>panOpen(!p.classList.contains('on'));
 p.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-x]'))return panOpen(false);const tb=t.closest('[data-t]');if(tb){tab=tb.dataset.t;panPaint();return;}
  if(t.closest('[data-sim]')){const N=['Lucía Gómez','Martín Rodríguez','Sofía Fernández','Diego López','Valentina Ruiz','Juan Pérez','Camila Torres'];const n=N[Math.floor(Math.random()*N.length)];const m=Math.round((2000+Math.random()*48000)/50)*50;track({id:'sim-'+Date.now(),monto:m,medio:'transferencia',de:n,ref:'Simulada'});return;}
  const nx=t.closest('[data-arrnx]');if(nx){const A=LS.get(K_ARR,[]);const x=A[+nx.dataset.arrnx];if(x){x.estado=x.estado==='Recibido'?'Código enviado':'Resuelto';LS.set(K_ARR,A);panPaint();}}});
 p.addEventListener('change',e=>{const o=e.target.dataset.o;if(!o)return;
  if(o==='notif'&&e.target.checked&&'Notification' in W&&Notification.permission!=='granted'){Notification.requestPermission().then(r=>{opt.notif=r==='granted';e.target.checked=opt.notif;saveOpt();if(r!=='granted')toast('<span class="ic">🔔</span><div><b>El navegador no dio permiso</b><div>Habilitá las notificaciones del sitio en el candado de la barra de direcciones.</div></div>','wait');});return;}
  opt[o]=e.target.type==='checkbox'?e.target.checked:e.target.value;saveOpt();if(o==='voz'&&opt.voz)say('Listo: te aviso por voz cada transferencia que entre.');panPaint();});
 W.addEventListener('vbcom:arrep',ev=>{const it=ev.detail||{};toast('<span class="ic">↩️</span><div><b>Nuevo pedido de arrepentimiento</b><div>'+esc(it.nombre||'')+' · código '+esc(it.code||'')+'</div><div class="mut">Respondé dentro de las 24 horas.</div></div>','wait',12000);notify('↩️ Pedido de arrepentimiento',(it.nombre||'')+' · '+(it.code||''));panPaint();});
 W.addEventListener('storage',e=>{if(e.key===K_ARR)panPaint();});}
function panTick(){let adm=false;try{adm=T.admin?!!T.admin():false;}catch(e){}const fab=document.getElementById('vbc-fab');
 if(adm&&!fab)panBuild();const f2=document.getElementById('vbc-fab');if(f2){f2.classList.toggle('on',adm);if(!adm){const p=document.getElementById('vbc-pan');p&&p.classList.remove('on');}}
 if(adm)poll();}
if(T.admin){setInterval(panTick,1500);setTimeout(panTick,600);}
W.VBCOM.track=track;
/* ---------- 5) escanear con el celular en cualquier pantalla (código de barras o QR) ----------
   Botón «📷» en el panel: escanea y escribe el código en el campo que estabas usando (búsqueda de productos, Vender, stock,
   DNI, patente, cupón, tarjeta del club…) y lo confirma con Enter. Si no había un campo elegido, usa el buscador de la pantalla.
   Usa el lector del navegador (Chrome/Android); en iPhone carga un lector alternativo. */
const SC=C.scan||{};
const SC_CSS=`#vbs-fab{position:fixed;right:var(--vbc-r,14px);bottom:calc(var(--vbc-bm,200px) + 58px);z-index:2147482000;display:none;width:52px;height:52px;border-radius:50%;border:0;background:#16181d;color:#fff;font-size:24px;box-shadow:0 8px 22px rgba(0,0,0,.3);cursor:pointer}
#vbs-fab.on{display:block}
@media(min-width:901px){#vbs-fab{bottom:calc(var(--vbc-b,150px) + 58px)}}
.vbs-ov{position:fixed;inset:0;z-index:2147483100;background:#000;display:flex;flex-direction:column;font:15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff}
.vbs-ov video{flex:1;width:100%;object-fit:cover;background:#000;min-height:0}
.vbs-frame{position:absolute;left:50%;top:42%;width:min(78vw,340px);height:min(46vw,200px);transform:translate(-50%,-50%);border:3px solid #fff;border-radius:18px;box-shadow:0 0 0 9999px rgba(0,0,0,.45);pointer-events:none}
.vbs-frame::after{content:"";position:absolute;left:8%;right:8%;top:50%;height:2px;background:#ff3b30;box-shadow:0 0 10px #ff3b30;animation:vbsL 1.6s ease-in-out infinite}
@keyframes vbsL{0%,100%{transform:translateY(-60px)}50%{transform:translateY(60px)}}
.vbs-top{position:absolute;left:0;right:0;top:0;padding:14px 16px;display:flex;align-items:center;gap:10px;background:linear-gradient(#000a,#0000)}
.vbs-top b{flex:1;font-size:16px}.vbs-top button,.vbs-bot button{min-height:46px;min-width:46px;border-radius:12px;border:0;background:rgba(255,255,255,.16);color:#fff;font:700 15px inherit;cursor:pointer;padding:0 14px}
.vbs-bot{padding:12px 14px calc(12px + env(safe-area-inset-bottom));display:flex;gap:8px;background:#111}
.vbs-bot input{flex:1;min-width:0;min-height:46px;border-radius:12px;border:0;padding:0 12px;font:16px inherit;color:#111;background:#fff}
.vbs-msg{position:absolute;left:0;right:0;bottom:84px;text-align:center;padding:0 16px;text-shadow:0 1px 4px #000}
.vbs-ok{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:2147483101;background:#0f9d58;color:#fff;padding:10px 16px;border-radius:999px;font:700 14px system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.3)}`;
let lastField=null,lastAt=0;
const fieldOK=el=>el&&el.tagName==='INPUT'&&!/^(password|checkbox|radio|file|range|color|date|time|datetime-local|month|week|hidden|submit|button)$/i.test(el.type||'')&&!el.closest('.vbarr,.vbs-ov,#vbc-pan')&&!el.readOnly&&!el.disabled;
document.addEventListener('focusin',e=>{if(fieldOK(e.target)){lastField=e.target;lastAt=Date.now();}},true);
const visible=el=>el&&el.isConnected&&(el.offsetParent!==null||el.getClientRects().length>0);
function scanTarget(){if(lastField&&visible(lastField)&&Date.now()-lastAt<120000)return lastField;
 try{if(SC.target){const t=SC.target();if(t)return t;}}catch(e){}
 const q=[...document.querySelectorAll('input[type=search],input[placeholder*="uscar"],input[placeholder*="ódigo"],input[placeholder*="odigo"],input[placeholder*="atente"],input[placeholder*="ocumento"],input[placeholder*="DNI"],input[placeholder*="ocio"],input[placeholder*="icket"],input[placeholder*="CUIT"],input[placeholder*="SKU"],input[aria-label*="uscar"]')].filter(x=>visible(x)&&fieldOK(x)&&!x.closest('#side,nav,[role=navigation]'));
 return q[0]||null;}
function deliver(code){const t=scanTarget();code=String(code).trim();
 const ok=document.createElement('div');ok.className='vbs-ok';ok.textContent='✅ Leído: '+code;document.body.appendChild(ok);setTimeout(()=>ok.remove(),2200);
 try{navigator.vibrate&&navigator.vibrate(80);}catch(e){}chime&&chime();
 if(SC.handle){try{if(SC.handle(code,t)===true)return;}catch(e){}}
 if(!t){try{navigator.clipboard&&navigator.clipboard.writeText(code).catch(()=>{});}catch(e){}toast('<span class="ic">📋</span><div><b>Código leído: '+esc(code)+'</b><div>Tocá el campo donde va y volvé a escanear, o pegalo.</div></div>','wait',6000);return;}
 t.focus();const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(t,code);
 t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));
 setTimeout(()=>{['keydown','keypress','keyup'].forEach(ty=>t.dispatchEvent(new KeyboardEvent(ty,{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true})));},60);}
function loadZX(){return new Promise((res,rej)=>{if(W.ZXing)return res(W.ZXing);const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@zxing/library@0.21/umd/index.min.js';s.onload=()=>W.ZXing?res(W.ZXing):rej();s.onerror=rej;document.head.appendChild(s);});}
async function scanOpen(){if(!document.getElementById('vbs-css')){const st=document.createElement('style');st.id='vbs-css';st.textContent=SC_CSS;document.head.appendChild(st);}
 const tgt=scanTarget();const ov=document.createElement('div');ov.className='vbs-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Escanear código');
 ov.innerHTML='<video playsinline muted autoplay></video><div class="vbs-frame" aria-hidden="true"></div><div class="vbs-top"><b>📷 Escanear código'+(tgt&&(tgt.placeholder||tgt.getAttribute('aria-label'))?' · '+esc((tgt.getAttribute('aria-label')||tgt.placeholder).slice(0,40)):'')+'</b><button type="button" data-torch="1" title="Linterna" style="display:none">🔦</button><button type="button" data-x="1" aria-label="Cerrar">✕</button></div><p class="vbs-msg">Apuntá al código de barras o al QR. Se lee solo.</p><div class="vbs-bot"><input inputmode="text" placeholder="…o escribilo acá" aria-label="Código"><button type="button" data-man="1">Usar</button></div>';
 document.body.appendChild(ov);const v=ov.querySelector('video'),msg=ov.querySelector('.vbs-msg');let stream=null,done=false,timer=null,zr=null;
 const stop=()=>{done=true;clearInterval(timer);try{zr&&zr.reset();}catch(e){}if(stream)stream.getTracks().forEach(t=>t.stop());ov.remove();};
 const got=c=>{if(done||!c)return;stop();deliver(c);};
 ov.addEventListener('click',e=>{if(e.target.closest('[data-x]'))stop();else if(e.target.closest('[data-man]')){const c=ov.querySelector('.vbs-bot input').value;if(c.trim())got(c);}
  else if(e.target.closest('[data-torch]')&&stream){const tr=stream.getVideoTracks()[0];const on=!tr.__t;tr.applyConstraints({advanced:[{torch:on}]}).then(()=>{tr.__t=on;}).catch(()=>{});}});
 ov.querySelector('.vbs-bot input').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ov.querySelector('[data-man]').click();}});
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msg.textContent='Este navegador no permite usar la cámara: escribí el código abajo.';return;}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});}
 catch(e){msg.textContent='No pudimos abrir la cámara. Revisá el permiso de cámara del sitio (candado de la barra de direcciones) o escribí el código abajo.';return;}
 if(done){stream.getTracks().forEach(t=>t.stop());return;}
 v.srcObject=stream;try{await v.play();}catch(e){}
 try{const tr=stream.getVideoTracks()[0];const cap=tr.getCapabilities&&tr.getCapabilities();if(cap&&cap.torch)ov.querySelector('[data-torch]').style.display='';}catch(e){}
 let det=null;
 if('BarcodeDetector' in W){try{let fm=['qr_code','ean_13','ean_8','upc_a','upc_e','code_128','code_39','code_93','itf','codabar','data_matrix','pdf417','aztec'];try{const sup=await BarcodeDetector.getSupportedFormats();if(sup&&sup.length)fm=fm.filter(f=>sup.includes(f));}catch(e){}det=new BarcodeDetector({formats:fm});}catch(e){det=null;}}
 if(det){timer=setInterval(async()=>{if(done||v.readyState<2)return;try{const r=await det.detect(v);if(r&&r[0])got(r[0].rawValue);}catch(e){}},180);return;}
 try{const Z=await loadZX();if(done)return;zr=new Z.BrowserMultiFormatReader();zr.decodeFromStream(stream,v,(r)=>{if(r)got(r.getText());});}
 catch(e){msg.textContent='Tu navegador no lee códigos con la cámara sin conexión. Escribí el código abajo o usá un lector USB.';}}
function scanTick(){let adm=false;try{adm=T.admin?!!T.admin():false;}catch(e){}if(SC.off)adm=false;
 let f=document.getElementById('vbs-fab');
 if(adm&&!f){if(!document.getElementById('vbs-css')){const st=document.createElement('style');st.id='vbs-css';st.textContent=SC_CSS;document.head.appendChild(st);}
  f=document.createElement('button');f.id='vbs-fab';f.type='button';f.title='Escanear código de barras o QR con la cámara';f.setAttribute('aria-label','Escanear con la cámara');f.textContent='📷';
  f.addEventListener('pointerdown',e=>e.preventDefault());f.addEventListener('click',scanOpen);document.body.appendChild(f);}
 if(f){const mob=W.matchMedia('(pointer:coarse)').matches||W.innerWidth<=900||!!SC.always;f.classList.toggle('on',adm&&mob);}}
if(T.admin){setInterval(scanTick,1500);setTimeout(scanTick,700);}

/* ---------- 6) V27.49 · botones flotantes ordenados (una sola columna, nunca encima de un diálogo) ----------
   Junta Escanear 📷, Cobros 💸, «Cómo probar la demo» 💡 y el Asistente propio de la demo en una columna abajo a la derecha,
   por encima de la barra inferior del celular. En el celular son botones redondos de 44 px con su ícono.
   Se esconden mientras hay un diálogo abierto y mientras se desplaza la pantalla (vuelven solos al soltar),
   y la página deja espacio abajo para que nada quede tapado al final. */
const DK_IDS=['vbinst','aiFab','vbg-pill','vbc-fab','vbs-fab'];/* de abajo hacia arriba */
const DK_IC={'vbg-pill':'💡','vbc-fab':'💸','aiFab':'✨'};
const DK_CSS=`.vbd-mini{width:44px!important;height:44px!important;min-height:44px!important;min-width:44px!important;padding:0!important;border-radius:50%!important;overflow:hidden!important;white-space:nowrap!important;font-size:0!important;gap:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;position:fixed!important}
.vbd-mini::before{content:attr(data-vbd-ic);font-size:20px;line-height:1}
.vbd-mini>*{display:none!important}.vbd-mini#vbc-fab>.b:not(:empty){display:inline-grid!important;position:absolute;top:-2px;right:-2px;min-width:18px;height:18px;font-size:11px}
#vbs-fab.vbd-mini::before{content:none}#vbs-fab.vbd-mini{font-size:22px!important}
.vbd-hide{opacity:0!important;pointer-events:none!important;transform:scale(.85)!important}
.vbd-item{transition:opacity .18s ease,transform .18s ease,bottom .18s ease!important}
@media (prefers-reduced-motion:reduce){.vbd-item{transition:none!important}}`;
let dkScrollT=0,dkScrolling=false;
function dkModal(){/* hay un diálogo, una hoja o el escáner abiertos */
 const q=document.querySelectorAll('[role=dialog],[aria-modal=true],.modal,.ov,.overlay,.drawer,.sheet,.vbs-ov,#vbz-ov,#vbarr-ov,.vbarr,dialog[open]');
 for(const e of q){if(e.closest('#vbc-pan'))continue;const st=getComputedStyle(e);if(st.display==='none'||st.visibility==='hidden'||+st.opacity<0.05)continue;const r=e.getBoundingClientRect();if(r.width>200&&r.height>150)return true;}return false;}
let dkBaseV=0,dkBaseAt=0,dkBaseKey='';
function dkBase(){/* altura de lo fijo de abajo en el celular: barra de pestañas y barra de «Ver ticket y cobrar» */
 const key=location.hash+'|'+innerWidth+'x'+innerHeight;if(key===dkBaseKey&&Date.now()-dkBaseAt<2500)return dkBaseV;
 const H=innerHeight,Wd=innerWidth;let b=0;
 for(const e of document.querySelectorAll('body *')){if(e.closest('#vbc-pan,.vbd-item'))continue;const r=e.getBoundingClientRect();if(r.width<Wd*.6||r.height<20||r.height>220||r.top<H*.55||r.bottom>H+2||r.bottom<H-260)continue;
  const st=getComputedStyle(e);if(st.position!=='fixed'&&st.position!=='sticky')continue;if(st.display==='none'||st.visibility==='hidden'||+st.opacity<0.05)continue;b=Math.max(b,H-r.top);}
 dkBaseV=b;dkBaseAt=Date.now();dkBaseKey=key;return b;}
function dkTick(){
 if(!document.getElementById('vbd-css')){const st=document.createElement('style');st.id='vbd-css';st.textContent=DK_CSS;document.head.appendChild(st);}
 const mob=W.innerWidth<=900,modal=dkModal();
 const els=DK_IDS.map(id=>document.getElementById(id)).filter(e=>{if(!e)return false;e.classList.remove('vbd-mini');const st=getComputedStyle(e);return st.display!=='none'&&st.visibility!=='hidden'&&st.position==='fixed';});
 let y=dkBase()+(mob?12:18);const gap=mob?10:12;let tot=0;
 for(const e of els){e.classList.add('vbd-item');
  const mini=mob&&e.id!=='vbs-fab'?true:false;
  if(mob&&DK_IC[e.id]){e.setAttribute('data-vbd-ic',DK_IC[e.id]);e.classList.toggle('vbd-mini',mini);}else e.classList.remove('vbd-mini');
  if(e.id==='vbs-fab'&&mob)e.classList.add('vbd-mini');
  e.style.setProperty('right',(mob?12:18)+'px','important');e.style.setProperty('left','auto','important');e.style.setProperty('bottom',y+'px','important');
  e.style.setProperty('z-index','2147482000','important');
  const h=e.getBoundingClientRect().height||44;y+=h+gap;tot+=h+gap;
  e.classList.toggle('vbd-hide',modal||(mob&&dkScrolling));}
 /* espacio al final de la página para que el último contenido no quede debajo de los botones */
 const need=mob&&els.length?Math.min(170,tot)+'px':'';
 if(document.body.dataset.vbdPad!==need){document.body.dataset.vbdPad=need;document.body.style.setProperty('padding-bottom',need?`calc(${need} + env(safe-area-inset-bottom,0px))`:'');}}
W.addEventListener('scroll',()=>{if(W.innerWidth>900)return;dkScrolling=true;clearTimeout(dkScrollT);dkTick();dkScrollT=setTimeout(()=>{dkScrolling=false;dkTick();},900);},{passive:true,capture:true});
W.addEventListener('resize',dkTick);setInterval(dkTick,600);setTimeout(dkTick,800);

/* ---------- 7) V27.49 · Vender más limpio: renglón compacto, total siempre a la vista y celular sin relleno ----------
   Sólo cambia la presentación de la pantalla de venta (misma lógica, mismos atajos F1–F12).
   · Renglón: nombre, cantidad con − y +, precio e importe en una línea; la categoría se oculta.
   · Compu: el ticket es una columna fija; si hay muchos renglones se desplazan ellos y el Total y «Cobrar» quedan a la vista.
   · Celular: las teclas F1–F12 en una fila deslizable, sin el texto de ayuda ni los avisos de impresora y lector.
   · Acciones secundarias (presupuesto, envío, ingreso/egreso, pantalla del cliente, espera) agrupadas en una grilla que no se pisa. */
const PV_CSS=`body.vbpos2 #pcart .vbp-lines{display:flex;flex-direction:column;gap:6px}
body.vbpos2 #pcart .cline{padding:8px 10px!important;margin:0!important;border-radius:12px}
body.vbpos2 #pcart .cline>.row{gap:8px;align-items:center;flex-wrap:nowrap}
body.vbpos2 #pcart .cline>.row>b{font-size:.98rem;line-height:1.25;min-width:0;overflow-wrap:anywhere}
body.vbpos2 #pcart .cline>.row>.tag{display:none}
body.vbpos2 #pcart .cline>.row>[data-act=prm]{min-height:32px!important;min-width:32px!important;height:32px;width:32px;padding:0!important;border-radius:10px;flex:none}
body.vbpos2 #pcart .cline .f{display:grid!important;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1fr);gap:6px;margin-top:6px}
body.vbpos2 #pcart .cline .f>div{min-width:0}
body.vbpos2 #pcart .cline .f label{display:block;font-size:.7rem;font-weight:700;letter-spacing:.02em;opacity:.65;margin:0 0 2px}
body.vbpos2 #pcart .cline .f input{min-height:38px!important;height:38px;padding:4px 8px!important;font-size:1rem;font-variant-numeric:tabular-nums;text-align:right;width:100%;min-width:0}
body.vbpos2 #pcart .vbp-q{display:flex;align-items:stretch;gap:4px}
body.vbpos2 #pcart .vbp-q input{text-align:center}
body.vbpos2 #pcart .vbp-q button{flex:none;width:34px;min-height:38px;border-radius:10px;border:1px solid var(--line,#d8dce4);background:var(--card,#fff);color:inherit;font:700 18px/1 system-ui,sans-serif;cursor:pointer;padding:0}
body.vbpos2 #pcart .vbp-q button:hover{border-color:var(--gold,#c79a2b)}
body.vbpos2 #pcart .vbfr{margin:.35rem 0 0}body.vbpos2 #pcart .vbfr button{min-height:34px}
body.vbpos2 #pcart .vbfr-c button{min-height:30px!important;padding:2px 10px!important;font-size:.82rem!important;opacity:.85}
body.vbpos2 #pcart .total{font-variant-numeric:tabular-nums}
body.vbpos2 #pcart>p{margin:0!important}
body.vbpos2 #pcart .cline [data-act=wsPack],body.vbpos2 #pcart .cline [data-act=pesar]{min-height:32px!important;padding:3px 10px!important;font-size:.8rem!important;border-radius:999px!important}
body.vbpos2 #pcart .cline .row:has(>[data-act=wsPack]){gap:5px!important;margin-top:4px!important}
body.vbpos2 #pcart .cline>.sm,body.vbpos2 #pcart .cline>p{font-size:.78rem!important;line-height:1.3;margin:.3rem 0 0!important}
body.vbpos2 #pcart>.card .mut,body.vbpos2 #pcart>div>p.sm.mut{font-size:.78rem}
#vbp-mbar{position:fixed;left:10px;right:10px;z-index:2147481000;display:none;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px 10px 16px;border-radius:16px;background:#16181d;color:#fff;box-shadow:0 10px 26px rgba(0,0,0,.3);font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#vbp-mbar.on{display:flex}#vbp-mbar b{display:block;font-size:19px;font-variant-numeric:tabular-nums}
#vbp-mbar button{min-height:44px;border:0;border-radius:12px;padding:0 16px;font:800 14px system-ui,sans-serif;background:var(--gold,#c79a2b);color:#111;cursor:pointer}body.vbpos2 #pcart>.row:has(>.total){margin-top:4px}
body.vbpos2 #pcart .vbp-more{border:1px solid var(--line,#d8dce4);border-radius:12px;padding:0}
body.vbpos2 #pcart .vbp-more>summary{cursor:pointer;list-style:none;padding:10px 12px;font-weight:700;font-size:.9rem;display:flex;align-items:center;gap:6px;min-height:44px}
body.vbpos2 #pcart .vbp-more>summary::-webkit-details-marker{display:none}
body.vbpos2 #pcart .vbp-more>summary::after{content:'▾';margin-left:auto;transition:transform .15s}body.vbpos2 #pcart .vbp-more[open]>summary::after{transform:rotate(180deg)}
body.vbpos2 #pcart .vbp-more>summary small{font-weight:500;opacity:.7}
body.vbpos2 #pcart .vbp-g{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:0 10px 10px}
body.vbpos2 #pcart .vbp-g>.btn,body.vbpos2 #pcart .vbp-g>.row>.btn{white-space:normal;line-height:1.2;min-height:40px;font-size:.84rem;padding:6px 8px;margin:0;width:100%}
body.vbpos2 #pcart .vbp-g>.row{display:contents}
body.vbpos2 #pcart .vbp-g>.btn[data-act=qtSave]{grid-column:1/-1}
@media(min-width:901px){body.vbpos2 #pcart{position:sticky;top:10px;align-self:start;max-height:var(--vbp-mh,calc(100vh - 20px));display:flex;flex-direction:column;gap:8px;overflow:hidden}
 body.vbpos2 #pcart>*{flex:none}body.vbpos2 #pcart>.vbp-lines{flex:1 1 auto;min-height:150px;overflow:auto;padding-right:2px;overscroll-behavior:contain}
 body.vbpos2 #pcart>.vbp-more[open]{max-height:45vh;overflow:auto}}
@media(max-width:900px){body.vbpos2 .ux-desc{display:none}
 body.vbpos2 #fbar{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;gap:6px;padding-bottom:4px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;grid-template-columns:none!important}
 body.vbpos2 #fbar>.fk{flex:0 0 auto;min-width:86px;min-height:48px;scroll-snap-align:start}
 body.vbpos2 #devchips{display:none!important}
 body.vbpos2 #pcart .vbp-more>summary small{display:none}
 body.vbpos2 .pos{grid-template-columns:minmax(0,1fr)!important}body.vbpos2 .pos>*,body.vbpos2 .pos .card{min-width:0!important;max-width:100%}
 body.vbpos2 .row:has(>[data-act=prub]){flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}body.vbpos2 .row:has(>[data-act=prub])>*{flex:0 0 auto}
 body.vbpos2 #pcart .cline .f{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)}}`;
/* miniaturas: los productos sin foto muestran un ícono del producto sobre un color suave en lugar del carrito gris */
const PV_IC=[[/chocolate|bomb[oó]n|barrita/i,'🍫'],[/\byerba|\bmate\b/i,'🧉'],[/caf[eé]/i,'☕'],[/\bt[eé]\b|saquito/i,'🍵'],[/az[uú]car|endulz/i,'🍬'],[/fideo|tallar|spaghetti|ravio|ñoqui|pasta(?! dental)/i,'🍝'],[/arroz/i,'🍚'],[/aceite|oliva/i,'🫒'],[/leche|yogur/i,'🥛'],[/queso|muzza|mozza/i,'🧀'],[/jam[oó]n|fiambre|salame/i,'🥓'],[/manteca|crema/i,'🧈'],
 [/cerveza/i,'🍺'],[/vino|malbec|torront|espumante|champ/i,'🍷'],[/fernet|gin|vodka|whisk|licor|aperitivo/i,'🥃'],[/\bagua\b|mineral/i,'💧'],[/jugo|polvo/i,'🧃'],[/gaseosa|cola|lima|pomelo|soda|t[oó]nica/i,'🥤'],[/energ/i,'⚡'],
 [/alfajor|galleti|bizcoch|oblea/i,'🍪'],[/chicle|caramelo|gomit|pastilla|golosina/i,'🍬'],[/papas|snack|man[ií]|chizito|palito/i,'🥔'],[/\bpan\b|tostada|grisin/i,'🍞'],[/harina|polenta/i,'🌾'],[/huevo/i,'🥚'],
 [/tomate|pur[eé]/i,'🍅'],[/\bsal\b|condimento|pimienta/i,'🧂'],[/lavandina|detergente|limpiador|desinfect|suavizante|jab[oó]n en polvo/i,'🧴'],[/shampoo|acondicion|jab[oó]n|desodorante|crema de/i,'🧴'],[/pasta dental|cepillo/i,'🪥'],[/papel|servillet|rollo/i,'🧻'],[/pañal/i,'🍼'],
 [/reloj/i,'⌚'],[/gorra|gorro|sombrero/i,'🧢'],[/lente|anteojo/i,'🕶️'],[/anillo/i,'💍'],[/cadena|collar|dije|pulsera|esclava|aro/i,'📿'],[/billetera|cintur[oó]n|mochila|bolso/i,'👜'],[/vaso|taza|jarra|plato|olla|sart[eé]n|cubierto|bowl/i,'🍽️'],[/termo/i,'🧉'],[/vela|aroma|difusor/i,'🕯️'],
 [/cigarr|tabaco/i,'🚬'],[/pila|cargador|cable|auricular/i,'🔌'],[/helado/i,'🍦'],[/carb[oó]n|le[ñn]a/i,'🔥']];
const PV_COL=['#fde8d7','#e3f0fb','#e6f5e9','#fbe7ef','#efe9fb','#fff4d6','#e0f4f4','#f6ece2'];
function pvIcons(root){(root||document).querySelectorAll('.pt-ni').forEach(el=>{if(el.dataset.vbi)return;el.dataset.vbi='1';if(!/🛒/.test(el.textContent))return;
 const b=el.closest('button,.pt-b');const nm=((b&&b.querySelector('b'))||{}).textContent||'';const hit=PV_IC.find(x=>x[0].test(nm));
 let h=0;for(const ch of nm)h=(h*31+ch.charCodeAt(0))>>>0;el.style.background=PV_COL[h%PV_COL.length];
 if(hit){el.textContent=hit[1];el.classList.add('vbi-e');}else{el.textContent=(nm.trim()[0]||'·').toUpperCase();el.classList.add('vbi-l');}});}
if(!document.getElementById('vbi-css')){const st=document.createElement('style');st.id='vbi-css';st.textContent='.pt-ni.vbi-e{font-size:30px!important;filter:none!important;opacity:1!important}.pt-ni.vbi-l{font:800 26px/1 system-ui,sans-serif!important;color:#4a4a55!important;opacity:1!important}';document.head.appendChild(st);}
setInterval(()=>{try{pvIcons();}catch(e){}},900);
function pvFix(){const pc=document.getElementById('pcart');if(!pc)return;document.body.classList.add('vbpos2');
 if(!document.getElementById('vbp-css')){const st=document.createElement('style');st.id='vbp-css';st.textContent=PV_CSS;document.head.appendChild(st);}
 const ls=[...pc.children].filter(e=>e.classList&&e.classList.contains('cline'));
 if(ls.length&&!pc.querySelector(':scope>.vbp-lines')){const w=document.createElement('div');w.className='vbp-lines';w.setAttribute('role','list');w.setAttribute('aria-label','Renglones del ticket');ls[0].before(w);ls.forEach(l=>{l.setAttribute('role','listitem');w.appendChild(l);});
  const sel=w.querySelector('.cline.sel');if(sel&&w.scrollHeight>w.clientHeight)sel.scrollIntoView({block:'nearest'});}
 pc.querySelectorAll('input[data-fld="qty"][data-line]').forEach(inp=>{if(inp.parentElement.classList.contains('vbp-q'))return;const i=+inp.dataset.line;
  const q=document.createElement('span');q.className='vbp-q';inp.before(q);
  q.innerHTML='<button type="button" data-vbq="-1" data-i="'+i+'" aria-label="Uno menos">−</button>';q.appendChild(inp);q.insertAdjacentHTML('beforeend','<button type="button" data-vbq="1" data-i="'+i+'" aria-label="Uno más">+</button>');});
 /* acciones secundarias juntas, debajo de «Cobrar» */
 if(!pc.querySelector(':scope>.vbp-more')){const acts=[...pc.children].filter(e=>e.matches&&(e.matches('.btn[data-act=qtSave],.btn[data-act=repPos]')||(e.classList.contains('row')&&e.querySelector('[data-act=mov],[data-act=csOpen],[data-act=giHold],[data-act=giHoldList]'))));
  if(acts.length){const m=document.createElement('details');m.className='vbp-more';if(W.__vbpMore)m.open=true;
   const hold=pc.querySelector('[data-act=giHoldList]');const n=hold&&(hold.textContent.match(/\((\d+)\)/)||[])[1];
   m.innerHTML='<summary>Más acciones<small> · presupuesto, envío, efectivo'+(n?' · <b>'+n+' en espera</b>':', espera')+'</small></summary><div class="vbp-g"></div>';
   m.addEventListener('toggle',()=>{W.__vbpMore=m.open;try{pvH();}catch(e){}});
   acts[0].before(m);const g=m.querySelector('.vbp-g');acts.forEach(a=>g.appendChild(a));}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-vbq]');if(!b||typeof lineEdit!=='function')return;e.preventDefault();e.stopPropagation();const i=+b.dataset.i,L=pos.lines[i];if(!L)return;
 const kg=L.unit&&L.unit!=='u'&&L.unit!=='fr';const st=kg?0.1:1;let q=Math.round(((+L.qty||0)+st*(+b.dataset.vbq))*1000)/1000;
 if(q<=0){if(typeof toast==='function')toast('Para sacar el producto tocá ✕',0);return;}pos.sel=i;lineEdit(i,'qty',q);},true);
/* alto del ticket en compu: hasta el borde de abajo, o hasta los botones flotantes si quedan encima de la columna */
function pvH(){const pc=document.getElementById('pcart');if(!pc||W.innerWidth<=900)return;const r=pc.getBoundingClientRect();let lim=innerHeight-12;
 document.querySelectorAll('.vbd-item').forEach(e=>{const st=getComputedStyle(e);if(st.display==='none'||e.classList.contains('vbd-hide'))return;const b=e.getBoundingClientRect();if(b.left<r.right&&b.right>r.left)lim=Math.min(lim,b.top-10);});
 const mh=Math.max(260,Math.round(lim-Math.max(r.top,10)));pc.style.setProperty('--vbp-mh',mh+'px');}
W.addEventListener('scroll',()=>{try{pvH();}catch(e){}},{passive:true});W.addEventListener('resize',()=>{try{pvH();}catch(e){}});
/* celular: barra con el total y «Ver ticket y cobrar» en los sistemas que no la traen */
function pvTabH(){const H=innerHeight;let b=0;for(const e of document.querySelectorAll('nav,footer,[class*=tab],[class*=bottom],[class*=mnav],[id*=nav]')){if(e.id==='vbp-mbar'||e.closest('#vbp-mbar'))continue;const r=e.getBoundingClientRect();if(r.width<innerWidth*.8||r.bottom<H-2||r.height>140||r.height<20)continue;const st=getComputedStyle(e);if(st.position!=='fixed'||st.display==='none')continue;b=Math.max(b,H-r.top);}return b;}
function pvBar(){const pc=document.getElementById('pcart');let b=document.getElementById('vbp-mbar');
 const show=pc&&W.innerWidth<=900&&!document.getElementById('pos-mbar')&&typeof pos==='object'&&pos.lines&&pos.lines.length>0;
 if(!show){if(b)b.classList.remove('on');return;}
 if(!b){b=document.createElement('div');b.id='vbp-mbar';b.setAttribute('role','region');b.setAttribute('aria-label','Total del ticket');document.body.appendChild(b);
  b.addEventListener('click',e=>{if(!e.target.closest('button'))return;const c=document.getElementById('pcart');c&&c.scrollIntoView({behavior:'smooth',block:'start'});});}
 const r=pc.getBoundingClientRect(),inView=r.top<innerHeight-150&&r.bottom>0;
 let tot='';try{tot=typeof posTotal==='function'?money(posTotal()):'';}catch(e){}if(!tot){const t=pc.querySelector('.total');tot=t?t.textContent:'';}
 const n=pos.lines.reduce((a,l)=>a+(l.unit==='u'?(+l.qty||0):1),0);
 b.innerHTML='<div>'+Math.round(n)+' artículo'+(Math.round(n)===1?'':'s')+'<b>'+esc(tot)+'</b></div><button type="button">Ver ticket y cobrar ›</button>';
 b.style.bottom=(pvTabH()+10)+'px';b.classList.toggle('on',!inView);}
W.addEventListener('scroll',()=>{try{pvBar();}catch(e){}},{passive:true});
function pvInit(){if(typeof posCart!=='function'||typeof pos!=='object'||W.__vbpos2)return;W.__vbpos2=1;const _pc2=posCart;posCart=function(){const r=_pc2.apply(this,arguments);try{pvFix();pvH();pvBar();}catch(e){}return r;};
 setInterval(()=>{try{if(document.getElementById('pcart')){if(!document.querySelector('#pcart>.vbp-lines,#pcart>.vbp-more'))pvFix();pvH();pvBar();}else{pvBar();document.body.classList.remove('vbpos2');}}catch(e){}},700);}
setTimeout(pvInit,600);setTimeout(pvInit,3000);

/* ---------- 8) V27.49 · mismo orden y mismos nombres en el menú de todas las demos ----------
   C.nav = {ren:{id:'Nombre'}, sec:{'Sección vieja':'Sección nueva'}, first:{id:true}, home:'inicio', homeFrom:['mddash']}
   · ren: renombra la opción del menú (lateral y del celular) sin tocar ícono ni contador.
   · first: sube esa opción al primer lugar de su sección.
   · home: al entrar al panel se abre en «Resumen» (con «¿Qué querés hacer?»), igual que en las demás demos. */
const NV=C.nav||null;let nvHome=false;
function nvTick(){if(!NV)return;
 if(NV.ren)for(const id in NV.ren)document.querySelectorAll('a[data-ux="'+id+'"] .sp,a[data-id="'+id+'"] .sp').forEach(sp=>{if(sp.textContent!==NV.ren[id])sp.textContent=NV.ren[id];});
 if(NV.sec)document.querySelectorAll('.ux-sec').forEach(b=>{const sp=b.querySelector('.sp');const t=sp&&sp.textContent.trim();if(t&&NV.sec[t])sp.textContent=NV.sec[t];});
 if(NV.first)for(const id in NV.first)document.querySelectorAll('#side a[data-ux="'+id+'"]').forEach(a=>{const par=a.parentElement;if(!par)return;const f=[...par.children].find(x=>x.tagName==='A');if(f&&f!==a)par.insertBefore(a,f);});
 if(NV.home&&!nvHome){const h=location.hash||'';if(/^#panel\//.test(h)){nvHome=true;const cur=h.split('/')[1]||'';if((NV.homeFrom||[]).includes(cur))location.hash='#panel/'+NV.home;}}}
if(NV){setInterval(nvTick,700);setTimeout(nvTick,300);}

/* ---------- 9) V27.49 · la caja de hoy con movimiento (sólo datos de ejemplo) ----------
   En la demo, la caja abierta arranca a la mañana y las ventas de ejemplo de hoy quedan dentro del turno,
   así «Gestión de caja» muestra ventas, ticket promedio y efectivo esperado en lugar de todo en cero.
   Se hace una sola vez por juego de datos de ejemplo (si se reinicia la demo, se vuelve a hacer). Nunca toca ventas reales. */
function cajaHoy(){if(C.cajaHoy===false)return;try{if(typeof S!=='object'||!S||!Array.isArray(S.sales)||typeof openSess!=='function'||!S.cfg)return;
 const ss=openSess();if(!ss||ss.closedAt||S.cfg.vbCajaHoy===ss.id)return;
 const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
 const now=Date.now(),hoy=dk(now),b0=new Date(hoy+'T00:00:00').getTime();let ini=b0+9*3600000;const fin=now-8*60000;
 if(fin-ini<45*60000){S.cfg.vbCajaHoy=ss.id;return;}/* muy temprano: no se inventa nada */
 const real=S.sales.some(x=>x.sessId===ss.id&&!x.demo&&!x.acopio);if(real){S.cfg.vbCajaHoy=ss.id;return;}
 let T=S.sales.filter(x=>x.demo&&dk(x.ts)===hoy&&x.status!=='anulada');
 const want=Math.max(6,Math.min(14,Math.round((fin-ini)/3600000*1.6)));
 if(T.length<want){const pool=S.sales.filter(x=>x.demo&&x.status!=='anulada'&&dk(x.ts)<hoy&&x.items&&x.items.length).slice(-60);let q=0;
  for(let k=0;T.length<want&&k<pool.length*2;k++){const src=pool[(k*7)%pool.length];if(!src)break;const o=JSON.parse(JSON.stringify(src));o.id='hy'+(q++)+'_'+hoy.replace(/-/g,'');delete o.arca;delete o.cae;o.demo=true;T.push(o);S.sales.push(o);}}
 T.sort((a,b)=>a.ts-b.ts);T.forEach((x,k)=>{x.ts=ini+Math.round((k+0.5)/T.length*(fin-ini));x.sessId=ss.id;x.caja=ss.caja||x.caja||1;});
 if(!ss.demoOpenedAt){ss.demoOpenedAt=ss.openedAt;}ss.openedAt=Math.min(ss.openedAt,ini-25*60000);
 if(Array.isArray(S.movs)&&Array.isArray(S.rubros)&&!S.movs.some(m=>m.sessId===ss.id)){const R=S.rubros.filter(r=>r.kind!=='msec');const rC=R.find(r=>r.kind==='cobr'),rI=rC||R.find(r=>/vari|otro|general/i.test(r.name)&&r.kind!=='shared')||R.find(r=>r.kind!=='shared')||R[0],rE=R.find(r=>r.kind==='shared')||R.find(r=>r.kind!=='cobr')||R[0];
  const mk=(type,r,concept,amt,f)=>r&&S.movs.push({id:'dm'+type+ss.id,ts:Math.round(ini+(fin-ini)*f),sessId:ss.id,type,rubro:r.id,rubroName:r.name,concept,amount:amt,user:ss.openedBy||'ADMIN',demo:true});
  mk('ingreso',rI,rC?'Cobro de cuenta corriente en efectivo (ejemplo)':'Cambio para la caja (ejemplo)',2000000,.08);mk('egreso',rE,'Bolsas, rollos de ticket y limpieza (ejemplo)',850000,.55);}
 const cnt={};S.sales.filter(x=>x.demo&&/^\d+-\d+$/.test(x.n||'')).sort((a,b)=>a.ts-b.ts).forEach(x=>{const c=String(x.caja||1);cnt[c]=(cnt[c]||0)+1;x.n=c+'-'+cnt[c];});
 S.cfg.vbCajaHoy=ss.id;try{save();}catch(e){}try{typeof render==='function'&&/caja|inicio/.test(location.hash)&&render();}catch(e){}
}catch(e){}}
setInterval(cajaHoy,1500);setTimeout(cajaHoy,900);
(function(){const st=document.createElement('style');st.id='vbg-ux';st.textContent='@media(max-width:900px){.rtabs{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}.rtabs>*{flex:0 0 auto}.tw{-webkit-overflow-scrolling:touch}}';(document.head||document.documentElement).appendChild(st);})();
W.VBCOM.scan=scanOpen;W.VBCOM.scanDeliver=deliver;


/* ---------- 4) vender fraccionado (Vender del Sistema VB) ---------- */
function fracInit(){if(typeof lineEdit!=='function'||typeof pos!=='object'||typeof posCart!=='function'||W.__vbfrac)return;W.__vbfrac=1;
 const FCSS=`.vbfr{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:.45rem 0 .15rem}.vbfr .l{font-size:.82rem;font-weight:700;opacity:.8;margin-right:2px}
.vbfr button{min-height:38px;min-width:44px;padding:4px 10px;border-radius:10px;border:1px solid var(--line,#d8dce4);background:var(--card,#fff);color:inherit;font:700 .95rem inherit;cursor:pointer}
.vbfr button:hover{border-color:var(--gold,#c79a2b)}.vbfr .on{background:var(--gold,#c79a2b);color:#fff;border-color:transparent}
.vbfr-tag{display:inline-block;margin-left:.35rem;padding:1px 7px;border-radius:999px;font-size:.72rem;font-weight:700;background:color-mix(in srgb,var(--gold,#c79a2b) 18%,transparent)}`;
 const st=document.createElement('style');st.textContent=FCSS;document.head.appendChild(st);
 const isU=Lx=>Lx&&Lx.unit==='u';const pr=id=>{try{return prod(id);}catch(e){return null;}};const kit=p=>{try{return typeof isKit==='function'&&p&&isKit(p);}catch(e){return false;}};
 const _le=lineEdit;
 lineEdit=function(i,fld,v){const Lx=pos.lines[i];
  if(Lx&&isU(Lx)&&Lx.frac&&(fld==='qty'||fld==='amt')&&kit(pr(Lx.pid))){const num=String(v).replace(/\./g,'').replace(',','.');
   if(fld==='qty'){const q=parseFloat(String(v).replace(',','.'));if(!(q>0)){if(typeof toast==='function')toast('La cantidad debe ser mayor a cero.',1);return posCart();}Lx.qty=Math.round(q*1000)/1000;}
   else{const c=typeof cents==='function'?cents(v):Math.round(parseFloat(num)*100);if(!(c>0)||!(Lx.price>0))return posCart();Lx.qty=Math.round(c/Lx.price*1e6)/1e6;}
   if(Lx.qty>0&&Number.isInteger(Lx.qty))Lx.frac=0;pos.sel=i;posCart();return;}
  if(Lx&&isU(Lx)&&Lx.frac&&(fld==='qty'||fld==='amt')){Lx.unit='fr';const _ik=(typeof isKit==='function')?isKit:null;if(_ik)try{isKit=()=>false;}catch(x){}try{_le(i,fld,v);if(fld==='amt'){const c=typeof cents==='function'?cents(v):Math.round(parseFloat(String(v).replace(/\./g,'').replace(',','.'))*100);if(c>0&&Lx.price>0)Lx.qty=Math.round(c/Lx.price*1e6)/1e6;}}finally{Lx.unit='u';if(_ik)try{isKit=_ik;}catch(x){}}if(Lx.qty>0&&Number.isInteger(Lx.qty)&&!Lx.sueltas)Lx.frac=0;posCart();return;}
  if(Lx&&isU(Lx)&&fld==='qty'){const q=parseFloat(String(v).replace(',','.'));if(q>0&&!Number.isInteger(q)&&!kit(pr(Lx.pid))){Lx.frac=1;return lineEdit(i,fld,v);}}
  return _le(i,fld,v);};
 const fmtQ=q=>{const m={0.25:'¼',0.5:'½',0.75:'¾'};return m[Math.round(q*100)/100]||String(Math.round(q*1000)/1000).replace('.',',');};
 function setQ(i,q,sueltas){const Lx=pos.lines[i];if(!Lx)return;Lx.frac=1;Lx.sueltas=sueltas||null;
  const base=String(Lx.name).replace(/ · \d+ de \d+ sueltas$/,'');Lx.name=sueltas?base+' · '+sueltas.k+' de '+sueltas.n+' sueltas':base;lineEdit(i,'qty',String(q).replace('.',','));}
 function ask(title,html,onOk){const ov=document.createElement('div');ov.className='vbarr-ov';if(!document.getElementById('vbleg-css')){const s=document.createElement('style');s.id='vbleg-css';s.textContent=LEG_CSS;document.head.appendChild(s);}
  ov.innerHTML='<div class="vbarr" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><h3>'+esc(title)+'</h3>'+html+'<p class="err" role="alert"></p><div class="row"><button type="button" data-x="1">Cancelar</button><button type="button" class="pri" data-ok="1">Aplicar</button></div></div>';
  document.body.appendChild(ov);const f=ov.querySelector('input');f&&setTimeout(()=>{f.focus();f.select&&f.select();},30);
  const ok=()=>{const r=onOk(ov);if(r===true)ov.remove();else ov.querySelector('.err').textContent=r||'Revisá el dato.';};
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-x]'))ov.remove();else if(e.target.closest('[data-ok]'))ok();});
  ov.addEventListener('keydown',e=>{if(e.key==='Enter')ok();if(e.key==='Escape')ov.remove();});}
 const parseF=s=>{s=String(s||'').trim().replace(',','.');const m=s.match(/^(\d+)\s*\/\s*(\d+)$/);if(m)return +m[1]/+m[2];const n=parseFloat(s);return n;};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-vbfr]');if(!b)return;e.preventDefault();const i=+b.dataset.i;const Lx=pos.lines[i];if(!Lx)return;const k=b.dataset.vbfr;const p=pr(Lx.pid)||{};
  if(k==='open'){W.__vbfrOpen=Lx;return posCart();}
  if(k==='q')return setQ(i,+b.dataset.q);
  if(k==='otra')return ask('Otra fracción','<p class="mut">'+esc(Lx.name)+'. Escribí la cantidad con decimales o como fracción (por ejemplo 0,3 · 1/3 · 1,5).</p><label>Cantidad<input inputmode="decimal" value="'+esc(String(Lx.qty).replace('.',','))+'"></label>',ov=>{const q=parseF(ov.querySelector('input').value);if(!(q>0&&q<=9999))return 'Escribí una cantidad mayor a cero.';setQ(i,Math.round(q*1000)/1000);return true;});
  if(k==='imp')return ask('Vender por importe','<p class="mut">'+esc(Lx.name)+' · '+esc(typeof money==='function'?money(Lx.price):'')+' la unidad. El sistema calcula la fracción.</p><label>¿Cuánto quiere llevar en $?<input inputmode="decimal" placeholder="Ej.: 1500"></label>',ov=>{const c=parseF(ov.querySelector('input').value);if(!(c>0))return 'Escribí un importe mayor a cero.';Lx.frac=1;Lx.sueltas=null;Lx.name=String(Lx.name).replace(/ · \d+ de \d+ sueltas$/,'');lineEdit(i,'amt',String(c).replace('.',','));return true;});
  if(k==='sue'){const n0=p.fracN||p.packN||Lx.sueltas&&Lx.sueltas.n||'';return ask('Unidades sueltas','<p class="mut">Para vender sueltos productos que vienen en envase (cigarrillos, huevos, caramelos, pastillas…). El precio y el stock se descuentan en proporción.</p><div class="row" style="margin-top:6px"><label style="margin:0">¿Cuántas trae el envase?<input data-n inputmode="numeric" value="'+esc(n0)+'" placeholder="Ej.: 20"></label><label style="margin:0">¿Cuántas sueltas lleva?<input data-k inputmode="numeric" placeholder="Ej.: 3"></label></div>',ov=>{const n=parseInt(ov.querySelector('[data-n]').value,10),kk=parseInt(ov.querySelector('[data-k]').value,10);if(!(n>1))return 'Indicá cuántas unidades trae el envase.';if(!(kk>0&&kk<n*100))return 'Indicá cuántas sueltas lleva.';try{if(p.id&&!p.fracN){p.fracN=n;}}catch(x){}setQ(i,Math.round(kk/n*1000)/1000,{k:kk,n});return true;});}
 },true);
 const _pc=posCart;
 posCart=function(){const r=_pc.apply(this,arguments);try{
  document.querySelectorAll('input[data-fld="qty"][data-line]').forEach(inp=>{const i=+inp.dataset.line;const Lx=pos.lines[i];if(!isU(Lx))return;const isK=kit(pr(Lx.pid));if(isK)return;const f=inp.closest('.f');if(!f||f.nextElementSibling&&f.nextElementSibling.classList.contains('vbfr'))return;
   const selI=(typeof pos.sel==='number'&&pos.lines[pos.sel])?pos.sel:pos.lines.length-1;if(i!==selI&&!Lx.frac)return;
   if(!Lx.frac&&W.__vbfrOpen!==Lx){f.insertAdjacentHTML('afterend','<div class="vbfr vbfr-c"><button type="button" data-vbfr="open" data-i="'+i+'" aria-expanded="false">✂️ Fraccionar</button></div>');return;}
   const q=Lx.qty;const on=v=>Lx.frac&&!Lx.sueltas&&Math.abs(q-v)<1e-6?' on':'';
   f.insertAdjacentHTML('afterend','<div class="vbfr" role="group" aria-label="Vender fraccionado"><span class="l">✂️ '+(isK?'Porción':'Fraccionar')+'</span><button type="button" data-vbfr="q" data-q="0.25" data-i="'+i+'" class="'+on(.25)+'">¼</button><button type="button" data-vbfr="q" data-q="0.5" data-i="'+i+'" class="'+on(.5)+'">½</button><button type="button" data-vbfr="q" data-q="0.75" data-i="'+i+'" class="'+on(.75)+'">¾</button><button type="button" data-vbfr="otra" data-i="'+i+'">Otra…</button><button type="button" data-vbfr="imp" data-i="'+i+'">$ Por importe</button>'+(isK?'':'<button type="button" data-vbfr="sue" data-i="'+i+'">Sueltas…</button>')+(Lx.frac?'<span class="vbfr-tag">Fraccionado: '+esc(fmtQ(q))+(Lx.sueltas?' ('+Lx.sueltas.k+'/'+Lx.sueltas.n+')':'')+'</span>':'')+'</div>');});
 }catch(e){}return r;};}
setTimeout(fracInit,300);setTimeout(fracInit,2500);
/* ---------- 4b) fraccionado en otros sistemas: botones ¼ ½ ¾ junto a la cantidad (la cantidad ya acepta decimales) ---------- */
function fracInputs(){if(!C.fracInputs)return;document.querySelectorAll(C.fracInputs).forEach(inp=>{if(inp.__vbfr)return;inp.__vbfr=1;const w=document.createElement('span');w.className='vbfr2';w.setAttribute('role','group');w.setAttribute('aria-label','Vender fraccionado');
 w.innerHTML='<button type="button" data-q="0.25" title="Un cuarto">¼</button><button type="button" data-q="0.5" title="La mitad">½</button><button type="button" data-q="0.75" title="Tres cuartos">¾</button>';
 w.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;e.preventDefault();inp.value=String(b.dataset.q).replace('.',C.fracComma?',':'.');inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));});
 inp.insertAdjacentElement('afterend',w);});}
if(C.fracInputs){const st=document.createElement('style');st.textContent='.vbfr2{display:inline-flex;gap:3px;margin-left:4px;vertical-align:middle}.vbfr2 button{min-width:30px;min-height:30px;padding:0 6px;border-radius:8px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:700 13px/1 inherit;cursor:pointer}.vbfr2 button:hover{background:rgba(127,127,127,.15)}';document.head.appendChild(st);setInterval(fracInputs,800);}

})();
