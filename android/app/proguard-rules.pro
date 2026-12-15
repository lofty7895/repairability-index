# Kotlin serialization and Retrofit are retained through their annotations and generated serializers.
-keepattributes *Annotation*
-keep class kotlinx.serialization.** { *; }
-keepclassmembers class **$$serializer { *; }

