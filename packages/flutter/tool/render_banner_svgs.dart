import 'dart:convert';
import 'dart:io';

import 'package:winkfold/winkfold.dart';

/// Avatars shown in the README banner, one from each of eight packs.
const bannerAvatars = <String>[
  'doodles/heart-eyes',
  'blocks/side-eye-smirk',
  'profiles/tabby-cat',
  'bloom/chuckle',
  'stamps/beaming',
  'pixels/beret',
  'bauhaus/skip',
  'planets/opal',
];

/// Renders the banner avatars from the real engine output into `args[0]`
/// (default `build/banner-src`) and prints a JSON manifest on stdout.
void main(List<String> args) {
  final outDir = Directory(args.isNotEmpty ? args.first : 'build/banner-src')
    ..createSync(recursive: true);
  final manifest = <Map<String, Object?>>[];
  for (var i = 0; i < bannerAvatars.length; i++) {
    final id = bannerAvatars[i];
    const size = 108;
    final options = AvatarOptions(
      avatar: id,
      motion: 'always',
      size: size,
    );
    final svg = renderAvatarSvg(options);
    final file = File('${outDir.path}/avatar-$i.svg')..writeAsStringSync(svg);
    final resolved = resolveAvatar(options);
    manifest.add({
      'id': id,
      'slug': resolved.slug,
      'pack': resolved.pack,
      'name': resolved.name,
      'color': resolved.color,
      'file': file.path,
    });
  }
  stdout.writeln(jsonEncode(manifest));
}
