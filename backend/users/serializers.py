from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import AuditLog, Profile


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name")


class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    children_names = serializers.SerializerMethodField()
    linked_student_name = serializers.CharField(source="linked_student.full_name", read_only=True)
    linked_teacher_name = serializers.CharField(source="linked_teacher.full_name", read_only=True)

    class Meta:
        model = Profile
        fields = "__all__"

    def get_children_names(self, obj):
        return [student.full_name for student in obj.children.all()]


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=8, write_only=True)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150, allow_blank=True, required=False)
    role = serializers.ChoiceField(choices=Profile.Role.choices)
    phone = serializers.CharField(max_length=32, allow_blank=True, required=False)

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value

    def create(self, validated_data):
        role = validated_data.pop("role")
        phone = validated_data.pop("phone", "")
        user = User.objects.create_user(**validated_data)
        if role in {Profile.Role.SUPER_ADMIN, Profile.Role.ADMIN, Profile.Role.PRINCIPAL}:
            user.is_staff = True
            user.save(update_fields=["is_staff"])
        profile = Profile.objects.create(user=user, role=role, phone=phone)
        refresh = RefreshToken.for_user(user)
        return {
            "user": UserSerializer(user).data,
            "profile": ProfileSerializer(profile).data,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }


class AuditLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.username", read_only=True)

    class Meta:
        model = AuditLog
        fields = "__all__"
