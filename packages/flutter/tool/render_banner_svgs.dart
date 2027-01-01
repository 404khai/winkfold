import 'dart:convert';
import 'dart:io';

import 'package:winkfold/winkfold.dart';

/// Avatars shown in the README banner, one from each of eleven packs.
const bannerAvatars = <String>[
  'doodles/heart-eyes',
  'blocks/side-eye-smirk',
  'profiles/tabby-cat',
  'bloom/chuckle',
  'stamps/beaming',
  'pixels/beret',
  'bauhaus/skip',
  'planets/opal',
  'petals/cosmos',
  'orcs/krag',
  'fruits/kiwi',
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
    final isFruit = id.startsWith('fruits/');
    final svg = isFruit ? renderFruitsSvg(options) : renderAvatarSvg(options);
    final resolved =
        isFruit ? resolveFruitsAvatar(options) : resolveAvatar(options);
    final file = File('${outDir.path}/avatar-$i.svg')..writeAsStringSync(svg);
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
